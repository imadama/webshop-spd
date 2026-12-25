import type { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createProductsWorkflow,
  createProductCategoriesWorkflow,
} from "@medusajs/medusa/core-flows";
import rows from "./staging-products.json";

// Manual import only. Never change stock, pricing or descriptions of existing records.
export default async function stagingCatalog({
  container,
}: {
  container: MedusaContainer;
}) {
  const db = new URL(process.env.DATABASE_URL || "");
  if (
    process.env.SPD_STAGING !== "true" ||
    db.hostname !== "stage-db" ||
    db.pathname !== "/spd_stage" ||
    process.env.SMTP_HOST !== "stage-mail" ||
    !process.env.MOLLIE_API_KEY?.startsWith("test_") ||
    new URL(process.env.REDIS_URL || "").hostname !== "stage-redis"
  ) {
    throw Error("Isolated staging services required");
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const service = container.resolve(Modules.PRODUCT);
  const { data: channels } = await query.graph({
    entity: "sales_channel",
    fields: ["id"],
  });
  const { data: profiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  if (channels.length !== 1 || profiles.length !== 1)
    throw Error("Ambiguous staging defaults");
  const existing = await service.listProducts({
    handle: rows.map((r) => r.handle),
  });
  const pending = rows.filter(
    (r) => !existing.some((p) => p.handle === r.handle)
  );
  if (!pending.length) return console.log("STAGING_CREATED 0");
  const names = [...new Set(pending.map((r) => r.category))];
  const categories = await service.listProductCategories(
    {},
    { take: 100, select: ["id", "name", "handle"] }
  );
  const missing = names.filter(
    (name) => !categories.some((c) => c.name === name)
  );
  if (missing.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missing.map((name) => ({ name, is_active: true })),
      },
    });
  }
  const available = await service.listProductCategories(
    {},
    { take: 100, select: ["id", "name", "handle"] }
  );
  const { result } = await createProductsWorkflow(container).run({
    input: {
      products: pending.map((row) => ({
        handle: row.handle,
        title: row.title,
        description: row.description,
        ...(row.indicative
          ? {
              subtitle:
                "Voorbeeldfoto van een type 1-lader. De exacte uitvoering is nog niet bevestigd.",
            }
          : {}),
        metadata: {
          staging_preview: true,
          photo_source: row.source,
          indicative: row.indicative,
        },
        category_ids: [available.find((c) => c.name === row.category)!.id],
        thumbnail: row.urls[0],
        images: row.urls.map((url) => ({ url })),
        shipping_profile_id: profiles[0].id,
        sales_channels: [{ id: channels[0].id }],
        status: ProductStatus.PUBLISHED,
        options: [{ title: "Uitvoering", values: [row.sku] }],
        variants: [
          {
            title: row.sku,
            sku: row.sku,
            manage_inventory: false,
            options: { Uitvoering: row.sku },
            prices: [{ currency_code: "eur", amount: row.amount }],
          },
        ],
      })),
    },
  });
  console.log("STAGING_CREATED", result.length);
}

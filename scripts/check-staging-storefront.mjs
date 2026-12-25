import assert from "node:assert/strict";

const shop = "https://spd-shop-amr5deygtl.185.96.45.63.sslip.io";
const api = "https://spd-api-amr5deygtl.185.96.45.63.sslip.io";
const key = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;
assert(key?.startsWith("pk_"), "Set the staging publishable key");
async function read(url, headers = {}) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, 200, new URL(url).pathname);
  return response;
}
const store = async (path) =>
  (await read(api + "/store/" + path, { "x-publishable-api-key": key })).json();
const { regions } = await store("regions");
const region = regions.find((r) => r.countries.some((c) => c.iso_2 === "nl"));
const { products, count } = await store(
  "products?limit=100&region_id=" +
    region.id +
    "&fields=*variants.calculated_price,*images"
);
assert(products.length && products.length === count);
const sitemap = await (await read(shop + "/sitemap.xml")).text();
assert.match(
  await (await read(shop + "/robots.txt")).text(),
  /Disallow: \/\s*$/
);
const pages = [];
for (let page = 1; page <= Math.ceil(count / 12); page++) {
  pages.push(await (await read(shop + "/nl/store?page=" + page)).text());
}
const cards = pages.join("\n");
const { default: catalog } = await import(
  "../apps/backend/src/scripts/staging-products.json",
  { with: { type: "json" } }
);
for (const row of catalog) {
  const product = products.find((p) => p.handle === row.handle);
  assert(product, row.sku);
  assert.equal(product.title, row.title);
  assert.equal(product.description, row.description);
  assert.equal(product.thumbnail, row.urls[0]);
  assert.equal(product.variants[0].sku, row.sku);
  assert.equal(
    product.variants[0].calculated_price.calculated_amount,
    row.amount
  );
}
for (const product of products) {
  const url = shop + "/nl/products/" + product.handle;
  const html = await (await read(url)).text();
  assert(sitemap.includes("<loc>" + url + "</loc>"));
  assert(html.includes('rel="canonical" href="' + url + '"'));
  assert.match(html, /name="robots" content="noindex/);
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert(html.includes('name="description"'));
  const imported = catalog.find((r) => r.handle === product.handle);
  if (imported) {
    assert(html.includes(imported.description), product.handle);
    assert(
      html.includes(imported.urls[0]) ||
        html.includes(encodeURIComponent(imported.urls[0])),
      product.handle
    );
    if (imported.indicative)
      assert(html.includes("Voorbeeldfoto van een type 1-lader"));
  }
  const prices = product.variants.map(
    (v) => v.calculated_price.calculated_amount
  );
  assert(prices.length && prices.every((p) => Number.isFinite(p) && p >= 0));
  const price = Math.min(...prices);
  const displayed = html.match(
    /data-testid="product-price" data-value="([^"]+)"/
  );
  assert(displayed && Number(displayed[1]) === price);
  const card = cards
    .split('href="/nl/products/' + product.handle + '"')[1]
    ?.split("</a>")[0];
  assert(
    card?.includes(
      new Intl.NumberFormat("nl-NL", {
        style: "currency",
        currency: region.currency_code,
      }).format(price)
    )
  );
  if (!product.images.length && !product.thumbnail)
    assert(html.includes("spd-gallery-empty"));
  console.log(
    product.handle,
    prices.length,
    "variants",
    price,
    region.currency_code
  );
}
console.log("Passed", count, "product pages");

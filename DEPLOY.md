# SmartPowerDeals op Coolify

## Productie

Open via Tailscale het project SmartPowerDeals en kies `production`.
Controleer vóór een wijziging de namen en UUID's. Deze waarden zijn op 25 december 2026 in Coolify gecontroleerd.

| Onderdeel | UUID | Configuratie |
| --- | --- | --- |
| SmartPowerDeals | `msk4s88wkscwg4ggggc8sskc` | Project |
| production | `lko4gwc0g0gsw88w88g8ko4g` | Omgeving |
| smartpowerdeals-backend | `g8sw4c4cckwgwoosws44wccs` | `/apps/backend/Dockerfile`, poort 9000 |
| smartpowerdeals-storefront | `d8ow0ss4o4skggsw8cokwgkk` | `/apps/storefront/Dockerfile`, poort 8000 |
| smartpowerdeals-minio | `g0ggs00s4wwcg0oko4cc8wc8` | S3 via files.smartpowerdeals.nl |
| spd-postgres | `xk40g0okscokk0g00wwgkoos` | Database medusa |
| spd-redis | `uw2sukwkbhmcgxy0ad2iaruh` | Privé, poort 6379, AOF en noeviction |

Beide apps gebruiken de repository `imadama/webshop-spd` met de repositoryroot als buildcontext. Coolify staat op ‘Deploy on push (webhooks)’ voor `main`. Een push kan dus beide apps uitrollen. Controleer de webhookaflevering en de commit per app in Deployment Logs voordat je handmatig opnieuw deployt.

De productievariabele `REDIS_URL` verwijst naar de eigen spd-redis. Controleer vóór de eerste omschakeling de actieve en wachtende taken op de oude gedeelde Redis. Laat de gedeelde gegevens intact. Controleer na de uitrol de hostnaam, een geauthenticeerde PING en de verwerking van achtergrondtaken vanuit de nieuwe backend. Houd de verbindingsgegevens uit logs.

## Voor een release

1. Controleer in `spd-postgres → Backups` de laatste geslaagde back-up. De lokale planning is dagelijks om 02.17 UTC met maximaal 14 kopieën. Maak vóór migraties een extra back-up en controleer het resultaat. Test herstel in een afzonderlijke database. Externe opslag vereist een gevalideerde privébestemming. Gebruik hiervoor geen publieke productbucket.
2. Controleer de certificaten van smartpowerdeals.nl, www.smartpowerdeals.nl, app.smartpowerdeals.nl en files.smartpowerdeals.nl. Controleer bij mislukte vernieuwing de ACME-regels in de proxylogs. De gedeelde Traefik-proxy heeft zowel een Cloudflare DNS-resolver als een HTTP-resolver. Wijzigingen aan de gedeelde proxy kunnen andere projecten raken.
3. Installeer vanuit de root met `pnpm install --frozen-lockfile` en pnpm 10.16.1. Voer de controles hieronder uit. Gebruik geïsoleerde testdiensten, een geldige publiceerbare Medusa-sleutel voor de testomgeving en een Mollie-testsleutel.
4. Controleer het productbedrag, verzendkosten en btw in de winkelmand, in Mollie en op de order. Medusa v2 en Mollie gebruiken beide euro's. Controleer bestaande catalogusprijzen vóór ingebruikname. Wijzig bestaande orders of prijzen nooit automatisch.
5. Test een geslaagde en een geannuleerde betaling, een herhaalde webhook en een gedeeltelijke terugbetaling. Controleer dat per betaalde winkelmand precies één order ontstaat. Rond openstaande oude betalingssessies eerst af of laat de klant een nieuwe sessie starten. Oude sessies zonder verwachte waarde en valuta worden geweigerd.

```sh
pnpm --filter @dtc/backend test:unit
pnpm --filter @dtc/backend exec tsc --noEmit
pnpm --filter @dtc/storefront exec tsc --noEmit
pnpm --filter @dtc/backend build
pnpm --filter @dtc/storefront build
```

## Hersteltest PostgreSQL

Gebruik het pad uit de details van een geslaagde back-up in Coolify. Voer op de Docker-host vanuit de repository `sh scripts/check-postgres-backup.sh /pad/naar/backup.dmp` uit met een vertrouwde Medusa-dump. De lokale image `postgres:16-alpine` moet aanwezig zijn. De test gebruikt een tijdelijke database zonder netwerk, met 300 MB ruimte voor de uitgepakte database en transactielog. Controleer bij groei van de database of die limiet nog volstaat.

Controleer de aantallen tabellen, producten en regio’s en de melding `RESTORE_OK`. De test controleert ook op ongeldige indexen. Rollen, rechten en bestanden in MinIO vallen buiten deze test. De lokale back-ups blijven kwetsbaar bij verlies van de server.

## Mollie

Gebruik runtimevariabelen op de backend. Bewaar sleutels uitsluitend in de daarvoor bestemde geheime configuratie.

- `MOLLIE_API_KEY` bepaalt de modus. Gebruik voor tests een aparte testomgeving. Controleer vóór productie in Mollie of het gekoppelde websiteprofiel van de livesleutel daadwerkelijk smartpowerdeals.nl vermeldt. De sleutelnaam alleen is onvoldoende.
- `MOLLIE_REDIRECT_URL` is in productie `https://smartpowerdeals.nl/order/mollie-return`. De storefront voegt de landcode toe.
- `MOLLIE_WEBHOOK_URL` is in productie `https://app.smartpowerdeals.nl/hooks/mollie`. De backend geeft de URL per betaling mee. Deze route vereist geen Store API-key. De handler vraagt de betaling opnieuw op bij Mollie en vergelijkt die met de Medusa-sessie.

## Uitrol en controle

Bij handmatige uitrol komt de backend eerst. De container voert bij het starten migraties uit. Draai geen seed op productie. Controleer hierna de storefront met de juiste publieke backend-URL en publishable key tijdens de build. Controleer de interne backend-URL bij runtime.

```sh
curl -fsS https://app.smartpowerdeals.nl/health
curl -fsS https://smartpowerdeals.nl/api/health
curl -fsSL -o /dev/null https://www.smartpowerdeals.nl/
curl -fsS https://files.smartpowerdeals.nl/minio/health/live
```

Controleer ook een productpagina, afbeelding en winkelmand. Leg de geslaagde commit per app vast. Bij problemen met de release kun je terug naar de vorige compatibele image. Controleer eerst migraties en openstaande betalingen. Een image-rollback draait databasemigraties niet terug.

## Externe back-ups voorbereiden

De back-up van de productiedatabase staat lokaal. Controleer eerst een afzonderlijke privébestemming buiten de Coolify-host. Gebruik geen openbare productopslag.

1. Open in Coolify **Storage** en voeg de private S3-bestemming toe. Gebruik een eigen bucket met geblokkeerde publieke toegang, een HTTPS-endpoint en versleuteling bij opslag. Vul de toegangsgegevens alleen in Coolify in.
2. Valideer de verbinding. Test met een afzonderlijke testdatabase zonder klantgegevens. Controleer dat een opgeslagen dump zonder aanmelding niet leesbaar is en vergelijk de SHA-256-controlesom voor en na terughalen.
3. Herstel de teruggehaalde testdump met het script hierboven. Controleer de uitvoer en de vrije ruimte. Bij een mislukte controle blijft het bestaande schema intact.
4. Koppel pas bij de afgesproken productieomschakeling de gevalideerde bestemming aan het dagelijkse schema van spd-postgres. Houd de lokale kopieën aan. Controleer bij de eerste uitvoering zowel de lokale als de externe status en test periodiek herstel vanaf de externe opslag.

## Stagingcontrole webshop

Voer vanuit de repository `node scripts/check-staging-storefront.mjs` uit met `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` van staging. Wacht tot de nieuwe container gezond is en de vorige container is gestopt. Controleer in Mailpit per betaalde testorder dat precies één bevestiging is ontvangen en dat het ordernummer en het volledige bedrag in zowel HTML als tekst kloppen.

# Samtycke – testresultat och leveransgräns

Datum: 2026-12-05. Branch: `codex/marknadsforing-och-matning`.

## Genomfört lokalt

- Samtyckes-/runtime-tester: passerar. Verifierar gamla/trasiga/utgångna val, nekande, godkännande, en laddare per dokument, borttagning av förhandsköade events, nekad personalisering/annonsering, cookie-rensningens domän-/sökvägsförsök, återkallande, återbesök, nytt godkännande, flikändring, lagringsfel och avstängd laddare.
- Öppet hus-tester: passerar med den nya versions-/giltighetskontrollen. Ingen verklig anmälan skickad.
- TypeScript-kontroll: passerar (`tsc --noEmit --incremental false`).
- Produktionsbygge: passerar även efter slutliga kod-/konfigurationsändringar. Inga nya beroenden installerades.
- Samma runtime-testmatris körd mot bootstrap-koden extraherad från slutliga produktionsbyggets `sv.html`: passerar. Genererad HTML hade varken ovillkorlig GTM-scriptkälla eller GTM-noscript-iframe.
- Riktad ESLint-kontroll med installerad Next core-web-vitals-konfiguration på ändrade TS/TSX-källfiler: 0 fel, 0 varningar.
- `npm run lint` blockeras fortfarande av projektets befintliga inkompatibilitet mellan ESLint 8 och flat-konfigurationens import från `eslint/config`. Den konfigurationen har inte ändrats inom uppgiften.

Testkommandon:

```text
npm run test:consent
npm run test:openhouse
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run build
node scripts/test-consent-bootstrap.mjs --built
git diff --check
```

Runtime-tester använder en simulerad webbläsarmiljö och kontrollerar verklig genererad JavaScript, men laddar inte Googles tagg. De bevisar därför inte hur den publicerade Google-konfigurationen reagerar eller verkliga cookies utgångstider.

## Blockerat webbläsartest

Computer Use meddelade att åtkomst till Google Chrome inte var godkänd. Den inbyggda webbläsaren kunde inte nå `http://localhost:3100/sv/` (timeout). Lokal testserver startade, men även läsning från localhost via kommandot misslyckades, inklusive ett försök med utökad behörighet. Testservern stoppades före nästa bygge för att undvika byggcachekonflikt.

Agentens eget webbläsartest kunde inte genomföras. Användaren har därefter genomfört nedanstående lokala tester i Chrome inkognito. Dessa skiljs från tidigare tester av den gamla produktionsimplementationen.

## Användarutförd lokal webbläsarkontroll 2026-12-05

| Kontroll | Resultat och underlag |
| --- | --- |
| Nytt besök före val | Användaren rapporterar tomma Network-listor för både `googletagmanager` och `collect`. Nya dialogen visas i skärmbild. |
| Endast nödvändiga och omladdning | Användaren rapporterar fortsatt tomma nätverkslistor. Återkomst av bannern bekräftades inte separat. |
| Statistik godkänd utan manuell omladdning | Skärmbild visar `GTM-5MHP987L`. Användaren rapporterar `en = page_view`, `tid = G-50ZS3FYVBM` och efter precisering `gcs = G101`. Detta verifierar statistik beviljad och annonslagring nekad för anropet, inte samtliga Consent Mode-värden. Exakt antal första sidvisningar har inte separat verifierats. |
| Återkallande | Användaren rapporterar tom Analytics-cookielista. Gamla `collect`-rader låg kvar med Keep log; efter rensning och instruktion om väntan, scrollning och kursnavigation rapporterades tom lista. Inga nya collect-anrop observerade i det testet. |
| Automatisk omladdning | Användaren upprepade godkännande/återkallande och bekräftar att sidan laddas om utan manuell omladdning. |
| Cookie-livslängd, första avläsning | `_ga` uppgavs löpa ut 2027-02-03 09:16:42 UTC och `_ga_…` 2027-02-03 09:16:50 UTC. Det motsvarar cirka 60 dagar från testdagen. |
| Ingen förlängning vid återbesök – INTE GODKÄNT | Efter väntan/omladdning var `_ga` oförändrad på 09:16:42 UTC, men `_ga_…` hade flyttats från 09:16:50 till 09:21:55 UTC samma datum (5 minuter 5 sekunder). Kravet om oförlängd livslängd för båda cookies är därmed inte uppfyllt i observerat test. Orsaken är inte fastställd. Global `cookie_update: false` finns lokalt; jämför med destinations-/cookieinställningarna i GA4/GTM innan rättning väljs. Publiceringskontrollen för detta förblir blockerad. |

Detta är godkända grundfall för den lokala versionen, inte en fullständig webbläsarmatris eller produktionsverifiering. Faktisk cookie-livslängd, förlängning vid återbesök, race under scriptladdning, flikändring, lagringsfel, mobil/ytterligare webbläsare och fullständig kontroll av verksamhetsflöden är fortfarande öppna.

## Konfiguration inför förhandsmiljö

### Ändrad cookieinställning i GA4 – omtest krävs

Efter att sessionscookiens utgångstid flyttats fram öppnade användaren ”Åsidosätt cookie-inställningar”. Åsidosättningen var först av; när formuläret aktiverades visades 24 månader och senaste besöket. Användaren bekräftar 2026-12-05 sparande enligt instruktion: åsidosättning på, 2 månader och utgångstid relativt första besöket. Ingen bild av sparat slutläge har granskats. Detta påverkar det befintliga GA4-flödet, inte bara lokal testmiljö.

Utfallet är ännu inte verifierat. Lokalt anges fortfarande 60 dagar och `cookie_update: false`; konfiguration från kod/GTM kan ha företräde. Den tidigare avvikelsen ska inte avskrivas innan nya cookies har jämförts före och efter omladdning. Inga ytterligare kodändringar har gjorts för avvikelsen.

**Omtest efter sparad inställning:** användaren rapporterar först 2027-02-03 09:34:48 UTC för båda cookies. Efter omladdning ligger `_ga` kvar på samma tid, medan `_ga_…` flyttats till 09:40:38 UTC, en förlängning med 5 minuter 50 sekunder. Även detta test är underkänt för sessionscookien. Den sparade UI-inställningen har alltså inte visats lösa avvikelsen. Ingen slutsats om ett bekräftat Google-produktfel kan dras. Granska destinationsspecifika taggvärden och faktiskt tillämpad konfiguration före nästa lösningsförsök. Upprepa inte samma test utan en identifierad ändring eller ny diagnostisk fråga.

| Variabel | Beteende |
| --- | --- |
| `NEXT_PUBLIC_GTM_ID` | Validerat GTM-ID; skolans befintliga ID används om värdet saknas/är ogiltigt. |
| `NEXT_PUBLIC_GA4_ID` | Destination för Analytics-opt-out. Skolans ID används som standard. En annan container kräver uttryckligt giltigt GA4-ID, annars startar inte laddaren. |
| `NEXT_PUBLIC_ANALYTICS_ENABLED=false` | Stoppar vår GTM-laddare även efter godkännande; avsedd avstängningsväg vid fel. Kräver nytt bygge/publicering och stoppar inte andra widgetars egen mätning. |

Verifiera att containern endast skickar till den deklarerade destinationen. Konfigurationen stöder inte att en okänd mängd extra Google-destinationer läggs till utan motsvarande granskning. Någon separat testegendom eller testcontainer har inte skapats. Om produktionens ID används i lokal kontroll kan testhändelser nå produktionsrapporter; dokumentera dem och använd lämplig förhandsmiljö innan vidare testning.

## Kvar före publicering

1. Öppna den testade versionen i ett nytt webbläsarläge. Utan val ska varken GTM eller Analytics-mätanrop laddas. Testa även sparat nekande och gamla godkännanden.
2. Godkänn statistik: verifiera en GTM-laddning, rätt GA4-ID och en korrekt första sidvisning. Kontrollera annonser/personalisering som nekade och att inga förhandsinteraktioner återspelas.
3. Kontrollera faktisk cookie-utgång på högst 60 dagar och att återbesök inte förlänger perioden. Globala `gtag set`-värden kan påverkas av extern containerkonfiguration och måste verifieras.
4. Testa navigation, språkbyte och bakåt. Testa ett utgående bokningsklick utan köp. Skilj `click` från `page_view`.
5. Återkalla medan sidan mäter: kontrollera att ingen ny mätning skickas, att kända Analytics-cookies försvinner och att automatisk omladdning återkommer utan taggar. Kontrollera även under pågående scriptladdning och mellan två flikar. Redan påbörjade anrop bedöms separat.
6. Godkänn på nytt. Kontrollera en ny korrekt start utan dubblering. Testa lagringsblockering och felmeddelande.
7. Testa dialog med tangentbord, mobilstorlek och ytterligare webbläsare. Kontrollera att policylänken går att läsa utan att godkänna och att sparat val inte ändras när dialogen stängs.
8. Verifiera att Coursely och öppet hus fungerar utan statistik. En riktig formulärsändning ska ske endast i avsedd testmiljö med testuppgifter. Granska widgetarnas egna mottagare separat.
9. Slutför policy-/leverantörsgranskning och fastställ testmiljö, versionsunderlag och publiceringsordning. Inga nya GTM-taggar behövs per automatik; verifiera befintlig Base och inställningarnas företräde.

Tekniska källor för cookie-inställningarna: [Googles GA4-konfigurationsreferens](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) och [anpassning av cookies](https://developers.google.com/tag-platform/security/guides/customize-cookies). `cookie_expires` och `cookie_update` anges globalt före containerstart; destinationsspecifika inställningar kan ha företräde och ska kontrolleras i den verkliga webbläsarverifieringen.

Kodändringen är inte publicerad, committad eller pushad. Ingen extern Google-konfiguration har ändrats av agenten. Nyhetsbrevsmodul, permanent trafikfiltrering och Coursely-köp ligger utanför denna implementation.

# Genomförandeplan – samtyckesstyrd Analytics för Fuego

Datum: 2026-12-05  
Branch: `codex/marknadsforing-och-matning`  
Status: Lokalt implementerad 2026-12-05. Produktions-/webbläsarverifiering och publicering återstår; ingen GTM-version publicerad.  
Övergripande plan: [Marknadsföring och mätning](MARKNADSFORING-OCH-MATNING-PLAN.md).

## Genomförandestatus 2026-12-05

- [x] ~~Inför gemensam, versionsmärkt samtyckesmodell och villkorad GTM-laddare.~~ `src/lib/consent.mjs` används både i bootstrap och via klientens API. Gamla godkännanden ger inte tillstånd i den nya modellen.
- [x] ~~Inför nekade annons-/personaliseringssignaler och ta bort ovillkorlig noscript-spårning.~~
- [x] ~~Implementera återkallande, Analytics-cookie-rensning och automatisk omladdning.~~ Logiken är automatiskt testad i simulerad webbläsarmiljö; verkliga Google-taggar är ännu inte slutverifierade.
- [x] ~~Hantera flikändringar, lagringsfel och tidsgränser.~~ Användaren godkände 180 dagar för samtyckesval och 60 dagar för Analytics-cookies utan förlängning. Timer, storage- och återbesökshantering ingår.
- [x] ~~Anpassa statistikval, lead-villkor och svenska/engelska texter.~~ Ingen nyhetsbrevsmodul ingår. Fullständig juridisk text-/leverantörsgranskning kvarstår i huvudplanen.
- [x] ~~Inför konfiguration för stopp och testdestination.~~ Se testprotokollet för miljövariabler; de kräver nytt bygge.
- [ ] Verifiera faktiska nätverksanrop, cookie-livslängd, omedelbart återkallande och osparade formulär i riktig webbläsare mot testad version.
- [ ] Rätta och testa att `_ga_…` inte får förlängd livslängd vid återbesök. Användarens test visar oförändrad `_ga` men 5 minuter 5 sekunders framflyttning för sessionscookien trots global `cookie_update: false`. Orsak ej fastställd; destinationsinställningar behöver jämföras. Publicera inte löftet om oförlängd cookie-livslängd som verifierat före godkänt omtest.
- [x] ~~Verifiera lokala grundfall i Chrome inkognito med användaren.~~ Före val/efter nekande: inga observerade GTM-/collect-anrop. Efter godkännande: rätt GTM/GA4 och G101. Efter återkallande: tom cookielista, inga nya collect-anrop efter loggrensning och automatisk omladdning bekräftad. Ovanstående bredare punkt förblir öppen för återstående deltester; se testprotokollet.
- [ ] Genomför mobil-/ytterligare webbläsarkontroll och tillgänglighetskontroll av dialogen i verklig UI.
- [ ] Godkänn konkret diff/testresultat och publicera separat. Ingen commit eller push utförd av agenten.

Se [testresultat och återstående kontroller](SAMTYCKE-TESTRESULTAT.md). Den ursprungliga arbetsordningen nedan är specifikationen; statuslistan ovan anger vad som faktiskt genomförts och vad som inte är verifierat.

## Resultatet vi ska uppnå

Analytics får börja skicka först efter giltigt statistiksamtycke. Nekande och återkallande ska fungera vid första besök, återbesök, intern navigation och språkbyte. Bokning och formulär ska fungera utan statistiksamtycke.

Remarketing och annonsanpassning ingår inte. Statistikvalet ska inte bevilja annons- eller personaliseringssamtycke. Nyhetsbrevsprenumeration är ett separat val.

Detta genomför en avgränsad teknisk samtyckesmodell, inte en garanti för fullständig GDPR-efterlevnad. Leverantörsvillkor, fullständig datainventering och verksamhetens gallring har egna uppgifter i huvudplanen.

## Nuläge och berörda delar

| Del | Nuläge | Planerad förändring |
| --- | --- | --- |
| `src/app/[lang]/layout.tsx` | GTM laddas ovillkorligt; noscript-iframe finns | Ersätt ovillkorlig laddning med en samtyckesstyrd klientkomponent. Ta bort ovillkorlig noscript-spårning; inget Analytics utan JavaScript. |
| `src/lib/consentBootstrap.mjs` | Default denied, återställer gamla localStorage-val | Återställ endast giltigt, versionsmärkt statistikval. Sätt nekade annons-/personaliseringsvärden och opt-out före eventuell laddare. |
| `src/components/CookieConsent.tsx` | Statistik och marknadsföring; uppdaterar signal men rensar inte cookies | Använd gemensam tillståndsmodell, ta bort inaktiv marknadsföringskategori, hantera återkallande och tillgängliga kontroller. |
| `src/lib/gtm.ts` | GTM-ID med miljööverstyrning och reservvärde | Behåll ID-validering. Säkerställ tillförlitligt GA4-ID för stoppfunktionen, utan en extra direkt GA4-installation. |
| Ny delad samtyckesmodul och GTM-laddare | Saknas | En ägare av samtyckestillstånd och en laddare som kan starta högst en gång per dokument. Slutliga filnamn väljs vid implementation. |
| Footer och öppet hus | Sidfoten öppnar inställningar; lead-koden läser gamla nycklar | Behåll sidfotslänken. Låt även lead-villkoret använda samma giltighetskontroll; gamla val får inte kringgå den nya modellen. |
| Svenska/engelska cookie- och policytexter | Beskriver även marknadsföring; saknar flera preciseringar | Anpassa texter till verifierat beteende och beslutade ändamål. Publicera inte obekräftade uppgifter. |
| GTM Base | Initialization – All Pages, inbyggda kontroller | Kan behållas om containern endast laddas efter statistikgodkännande och då ger en korrekt första sidvisning. Verifieras i preview; ny consent-trigger behövs inte automatiskt. |

Nuvarande container: `GTM-5MHP987L`. GA4: `G-50ZS3FYVBM`. Lokala miljövariabler kan ändra containern; därför ska kopplingen mellan container och stopparens mätnings-ID verifieras i test och produktion.

## 1. Förbered en isolerad ändring

- [ ] Läs aktuell branchstatus, lokala instruktioner och diff. Bevara annat arbete och dokumentera utgångscommit.
- [ ] Säkerställ att utvecklingsserver och produktionsbygge inte skriver till samma `.next` samtidigt. Upprepa inte tidigare byggcachekonflikt.
- [ ] Dokumentera nu publicerad GTM-version och exportera relevant konfiguration för jämförelse/återställning. Kontrollera om version 3 fortfarande är aktuell.
- [ ] Bekräfta faktisk testdomän och hur den kopplas till GTM/GA4. Använd preview/DebugView för diagnos; undvik ofrivilliga riktiga anmälningar och köp.
- [ ] Bestäm hur testtrafik dokumenteras. Aktivera inte ett permanent uteslutningsfilter som del av denna kodändring.

## 2. Definiera tillstånd och lagrat val

| Tillstånd | Laddare/mätning | Cookies |
| --- | --- | --- |
| Okänt, ogiltigt eller utgånget val | Ingen GTM-/GA4-laddning; fråga efter val | Skapa inga Analytics-cookies; rensa kända kvarvarande skolcookies enligt beslutad regel |
| Endast nödvändiga | Ingen GTM-/GA4-laddning | Inga nya Analytics-cookies; gamla ska rensas |
| Statistik godkänd | Återställ signaler först, ladda GTM därefter | Analytics-cookies får användas inom beslutad omfattning |
| Återkallat | Omedelbar spärr av vidare mätning och säker övergång till dokument utan mättaggar | Rensa skolans kända Analytics-cookies och verifiera att de inte återkommer |

- [ ] Lagrat val ska innehålla schemaversion, policyversion, statistikval, tidpunkt och giltighetsgräns. Ingen identitet behövs för att komma ihåg cookievalet.
- [ ] Giltighetstid för samtyckesval och Analytics-cookie ska beslutas separat innan implementationen färdigställs. GA4:s tvåmånadersretention är inte automatiskt cookie- eller samtyckeslivslängd.
- [ ] Vid införandet: gamla `all`/`custom`-godkännanden ger inte automatiskt ett nytt giltigt samtycke. Gamla nekanden kan bevaras som nekanden; okända och trasiga värden får aldrig ge godkännande. Begär nytt val där det behövs.
- [ ] Läs/skriv localStorage med felhantering. Om valet inte kan sparas ska det inte medföra oavsiktlig mätstart; sidan ska fortsatt fungera och kunna visa ett begripligt läge.
- [ ] Hantera ändringar mellan öppna flikar, exempelvis via storage-event. Återkallande i en flik ska stoppa mätningen i övriga flikar när de tar emot ändringen.

## 3. Blockera laddning och starta säkert

- [ ] Lägg nekade standardvärden för annonser och personalisering före externa mättaggar. Statistik är nekat tills ett giltigt godkännande finns.
- [ ] Ladda GTM endast vid giltigt statistiksamtycke. Varken en denied-signal ensam eller avmontering av en React-komponent är tillräcklig blockering.
- [ ] Ta bort ovillkorlig GTM-noscript-iframe så att besök utan JavaScript inte får en alternativ spårväg.
- [ ] Bevilja bara `analytics_storage` vid statistikval; håll `ad_storage`, `ad_user_data`, `ad_personalization` och `personalization_storage` nekade.
- [ ] Säkerställ exakt en laddare per dokument även med React Strict Mode, upprepade klick, språkbyte och omrendering.
- [ ] Köa inte historiska sidvisningar, klick eller leads från tiden före godkännande för senare sändning. Startmätningen avser den aktuella sidan när godkännandet träder i kraft.
- [ ] Använd GTM:s befintliga sidvisningsfunktion och verifiera antal innan eventuell extra manuell sidvisning införs. Undvik en ny direkt GA4-laddare.

## 4. Återkallande är en egen teknisk del

Föreslagen strategi är omedelbar lokal mätspärr följd av en automatiskt utförd omladdning till samma sida efter sparat nekande och cookie-rensning. Ingen manuell omladdning ska krävas. Omladdningen avlägsnar redan aktiva taggars lyssnare; på det nya dokumentet förblir GTM blockerat. Lösningen måste bevisas i test, inte antas fungera.

- [ ] Sätt Googles dokumenterade opt-out-egenskap `ga-disable-G-50ZS3FYVBM` innan fortsatta consent-/eventkommandon kan orsaka anrop. Verifiera stödet i den faktiska Base-implementationen.
- [ ] Spärra applikationens egna mät-event och avbryt väntande laddningsförsök. Förhindra race när GTM-skriptet hämtas samtidigt som samtycke återkallas.
- [ ] Spara nekandet så att nästa dokument inte laddar GTM. Vid lagringsfel måste en säker reservväg bestämmas och testas; starta inte automatiskt om med gammalt godkännande.
- [ ] Rensa kända `_ga`- och `_ga_*`-cookies för aktuell värd, host-only och relevanta överordnade domäner/sökvägar som observerats. Gör ingen generell radering av boknings-/säkerhetscookies.
- [ ] Gör automatiserad omladdning utan formulär-POST eller ändring av adress/språk/ankare. Hantera risken för förlorade osparade formulärvärden och förklara eventuell omladdning i inställningsdialogen.
- [ ] Kontrollera att inga nya mätanrop skapas av consent update, sidans avlastning eller gamla lyssnare efter återkallandet. Redan skickade/pågående anrop kan inte återtas och redovisas separat.
- [ ] Om denna strategi inte klarar kravet: stoppa leverans och utred en annan kontroll av taggarnas livscykel. Att enbart sätta denied eller ta bort script-elementet får inte redovisas som färdigt stopp.
- [ ] Verifiera nytt godkännande efter återkallande; gammal script-cache eller intern laddningsflagga får inte göra att mätningen uteblir eller dubbleras.

## 5. Banner, verksamhetsflöden och texter

- [ ] Visa nödvändigt och statistik med tydliga godkänn-/neka-val. Ta bort marknadsföringsval som inte används och håll nyhetsbrev separat.
- [ ] Undvik dubbla togglingar från både klick på föräldraelement och checkbox. Testa kontrollen med mus, tangentbord och skärmläsarnamn.
- [ ] Gör dialog, fokus, stängning och återöppning via Footer tillgängliga på svenska och engelska. Ett avbrutet redigeringsval får inte råka bli ett godkännande.
- [ ] Låt öppet hus-eventet kräva samma versions-/giltighetskontroll som laddaren. Behåll kravet på bekräftad registrering och befintlig deduplicering. Återsänd inte gamla registreringar när någon senare godkänner statistik.
- [ ] Testa Coursely och Turnstile utan statistiksamtycke. Kartlägg om externa widgetar själva startar mätning; sådana anrop omfattas inte automatiskt av vår GTM-spärr och får inte döljas i slutsatsen.
- [ ] Uppdatera banner-/policytexter på båda språken: ändamål, relevanta uppgifter/mottagare, faktiskt återkallande, Analytics-retention och skillnad mot verksamhetslagring. Använd inte obekräftade EU-lagringslöften.

## 6. Tester och godkännandekriterier

Bygg testbar logik för giltighet, signaler, cookie-rensning och laddningsbeslut. Utöka befintliga bootstrap-tester i stället för att duplicera dem. Webbläsartester behövs för det som enhetstest inte kan visa: faktiska anrop, cookies och redan aktiva taggar.

| Test | Godkänt resultat |
| --- | --- |
| Ny session, inget val | Inga GTM-/GA4-laddningar eller Analytics-anrop, inga nya statistikcookies |
| Neka och navigera/ladda om | Fortsatt noll Analytics-anrop, bokning/formulär fungerar |
| Godkänn statistik | En GTM-laddning; en avsedd första sidvisning för aktuell sida; statistik beviljad, annonser/personalisering nekade |
| Intern navigation, EN/SV och Bakåt | En korrekt sidvisning per avsett sidbyte; rätt adress och rubrik |
| Utgående eventbokning | Ett avsett klick-event till skolans GA4, inte ett köp-event |
| Återkalla medan mätning är aktiv | Ny mätning stoppas omedelbart, kända Analytics-cookies rensas, automatisk övergång kräver ingen manuell omladdning |
| Återkalla under scriptladdning | Ingen sen mätstart och inga återkommande Analytics-cookies |
| Återkalla i annan flik | Befintlig flik tar emot ändringen och upphör att mäta |
| Godkänn igen | En fungerande mätstart utan dubblering eller gamla köade events |
| Gammalt, trasigt, utgånget eller blockerat localStorage | Inget oavsiktligt godkännande; sidan går att använda |
| Gamla cookies plus nekat/okänt val | Analytics laddas inte och observerade skolcookies rensas enligt specifikation |
| JavaScript av eller Google blockerat | Ingen noscript-spårväg; sidinnehåll och tillämpliga reservvägar fungerar utan mätning |
| Öppet hus nekad/beviljad statistik | Anmälan fungerar i båda lägen. Lead skickas bara vid tillåten ny bekräftad registrering |

- [ ] Kör relevanta befintliga samtyckes-/öppet hus-tester och nya tester för ovanstående felmoder.
- [ ] Kör typkontroll och produktionsbygge utan samtidig dev-server mot samma byggmapp. Hantera dokumenterat lint-konfigurationsfel separat eller verifiera att det lösts.
- [ ] Verifiera i minst Chrome på dator och mobilstorlek samt ytterligare webbläsare för cookie-/lagringsbeteende.
- [ ] Använd Network även utan GTM Preview. Att Tag Assistant inte ansluter före samtycke kan vara väntat när containern blockeras.
- [ ] Spara avidentifierade resultat: tillstånd, sidväg, anropsantal, destination och cookie-namn. Spara inte råa cookie-ID:n, formulärdata eller kompletta HAR-filer i repot.

## 7. GTM, granskning och publicering

1. Implementera och testa lokalt utan att publicera GTM-ändringar. Kontrollera aktuellt containerinnehåll; en framtida extra tagg får inte ärva statistiksamtycke för annonsering.
2. Testa på en fastställd förhandsmiljö. Om separat testcontainer/mätnings-ID används ska även opt-out-ID och cookie-rensning matcha testmiljön. Byt inte produktions-ID på måfå.
3. Behåll Base:s nuvarande trigger om den fungerar med villkorad containerstart. Om GTM-ändringar behövs: beskriv exakt tagg/trigger och testresultat innan publicering; ändra inte DLV-fälten eller lead-triggern utan behov.
4. Granska konkret diff, testbevis, policytexter, eventuella kvarstående begränsningar och publiceringsordning tillsammans med användaren. Publicering sker som separat steg.
5. Publicera den testade applikationsversionen och endast nödvändiga samordnade GTM-ändringar. Testa kritiska samtyckesfall igen på produktion.
6. Återställningsplan: spara föregående app-/GTM-version och planera ett sätt att stänga av all mätning om något misslyckas. Återställ inte slentrianmässigt till ovillkorlig spårning. Välj teknisk avstängningsväg före publicering; den finns inte färdig i dag.

## Klart när

Alla kritiska samtyckestester ovan passerar, inga nya dubbla installationer eller förbjudna förhandsanrop har observerats, cookie-rensning och återgodkännande fungerar, verksamhetsflöden klarar nekande och texter motsvarar verifierat beteende. Kvarstående externa mottagare ska vara uttryckligt dokumenterade och bedömda, inte räknas som godkända på grund av att GTM fungerar.

Nyhetsbrevsmodul, dashboard, permanent interntrafikfilter, Coursely-köpintegration och fullständig verksamhetsgallring är separata uppgifter.

## Tekniskt underlag

- [Google: grundläggande Consent Mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic)
- [Google: opt-out via ga-disable](https://developers.google.com/tag-platform/security/guides/privacy)
- [Google: felsök samtyckesläge](https://developers.google.com/tag-platform/security/guides/consent-debugging)

Kontrollerat vid planeringen 2026-12-05. Exakt API-beteende ska verifieras mot vald taggversion vid implementationen.

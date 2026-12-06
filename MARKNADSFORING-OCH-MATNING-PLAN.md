# Plan för mätning och marknadsföring – Fuego Dance School

Skapad: 2026-11-28  
Status 2026-12-05: Nulägesgranskning och flera beslut dokumenterade. Användaren har uppdaterat avtal/kontakter, datadelning, Ads-annonsanpassning och GA4-retention enligt loggen. Samtyckesändringen är nu lokalt implementerad på marknadsföringsbranchen; slutlig webbläsarverifiering och publicering återstår. Historiska observationer nedan avser dåvarande produktion och är inte automatiskt aktuellt publicerat läge.

## Mål

Ge skolan en tillförlitlig översikt över vilka kanaler som leder till intresse, anmälningar och bokningar. Använd resultaten för att förbättra hemsidan och fördela marknadsföringsbudgeten.

Samla relevanta uppgifter för bestämda ändamål, med fungerande samtycke och begränsad lagring. Målet är användbara beslut, inte maximal insamling av personuppgifter.

## Börja här

**Första uppgiften är en granskning av befintlig GA4, Google Tag Manager och cookiesamtycke.** Vi behöver veta vad som faktiskt mäts innan vi lägger till mätning eller bygger en dashboard.

Underlag som behövs vid granskningen:

- Vilken GA4-egendom och webbdatastream som hör till produktionssidan.
- Vilken GTM-container som används och vilken version som är publicerad.
- Tillgång till relevanta inställningar via anslutna verktyg eller gemensam genomgång. Lösenord och hemliga nycklar ska inte skrivas i denna fil eller chatten.
- Vilken domän som är produktion respektive test.
- Information om Courselys stöd för mätning, bokningsbekräftelser och integrationer.

Leverans från första uppgiften: en nulägeslista med **fungerar**, **saknas**, **felaktigt** och **inte verifierat**, samt en prioriterad åtgärdslista. Granskningen ska först vara läsande, utan publicering av ändringar.

## Det vi redan vet och behöver verifiera

- Projektet innehåller integration för GTM och kod för cookiesamtycke. Detta bevisar inte att den publicerade GTM-containern eller GA4 är korrekt inställd.
- Lokala tester för samtyckets bootstrap och öppet hus passerade vid föregående granskning. Verkliga Analytics-anrop och cookies har därefter kontrollerats i Chrome före val, efter nekande, efter statistikgodkännande och efter återkallande; se resultaten i etapp 1.
- Kursbokningen använder en extern Coursely-widget. Slutförda bokningar är inte verifierade som mätbara.
- Produktionsbygget passerade. Separat ESLint-kontroll misslyckades på grund av konfigurationskompatibilitet; detta hanteras som en separat teknisk uppgift.
- Tidigare hämtad webbtext var cachad och kan inte användas för att fastställa den aktuella publicerade versionen.

## Etapp 1 – Inventera och kontrollera nuläget

- [x] ~~Bekräfta produktionsdomän, GA4-mätnings-ID och GTM-container-ID.~~
- [ ] Inventera publicerade taggar, triggers, variabler och externa mottagare.
- [ ] Kontrollera om GA4 laddas dubbelt eller skickar dubbla sidvisningar.
- [x] ~~Kontrollera sidvisningar vid första laddning, intern navigation och språkbyte.~~
- [x] ~~Kontrollera beteende innan val, efter nekande, efter godkännande och efter återkallande av samtycke.~~
- [x] ~~Kontrollera om Consent Mode använder grundläggande eller avancerat läge.~~
- [ ] Kontrollera att testtrafik och intern trafik kan identifieras och hållas utanför verksamhetsrapporter utan att legitim trafik försvinner.
- [x] ~~Inventera befintliga events och nyckelhändelser i GA4.~~
- [x] ~~Kontrollera tidszon, valuta, behörigheter och datalagringsinställningar.~~
- [x] ~~Kontrollera Search Console och eventuell koppling till GA4.~~
- [ ] Dokumentera brister och besluta åtgärdsordning.

Avbockat och överstruket betyder att kontrollen är utförd, inte att konfigurationen är felfri eller att brister har åtgärdats. Underlaget är användarens skärmbilder och återrapporterade tester i chatten den 2026-11-28. Ej avbockade punkter kan vara delvis genomförda enligt nedan.

### Dokumenterade resultat

| Område | Observation och avgränsning |
| --- | --- |
| Identitet | Produktion: `https://fuegodanceschool.se/`. GA4-egendom: `512273645`. Webbflöde: Fuego Dance School, flödes-ID `12956986642`, mätnings-ID `G-50ZS3FYVBM`. GTM: `GTM-5MHP987L`. Version 3 publicerad 2026-10-31. Jämförelse med lokal kod och testmiljö återstår. |
| Taggar, delvis inventerat | Två taggar visades: Base med Initialization – All Pages och öppet hus med `generate_lead`. Öppet hus-utlösaren kräver `form_id = open_house`; parametrarna är `form_id` och `course_interest_count`, via datalagervariabler. Taggen kräver extra `analytics_storage`. Base har inbyggda samtyckeskontroller utan extra samtyckeskrav. Fullständig inventering av variabler, mottagare och koppling till kod återstår. |
| Sidvisningar | Första sidvisning observerad. Navigation från öppet hus till startsidan och vidare till `/sv/courses/` gav rätt sidplats och rubrik. Språkbyte gav `/en/courses/`, rubrik `Courses | Fuego Dance School`. Bakåt gav en sidvisning för `/sv/` med rätt rubrik. Exakt antal vid språkbyte bekräftades inte separat. |
| Dubblering, delvis kontrollerat | Base aktiverades en gång i visad sammanfattning. Två anrop vid kursnavigation identifierades som en kurs-sidvisning och en scrollhändelse för startsidan. Ingen dubbel sidvisning belagd i dessa tester. Två poster ”Behållare har lästs in” observerades; full kontroll av eventuell dubbel laddning och direkt GA4-installation återstår. |
| Samtycke | Se testmatris nedan. Beteendet motsvarar avancerat Consent Mode: mätanrop skickas även med nekat lagringssamtycke. Detta skiljer sig från planens föreslagna grundläggande läge. Juridisk bedömning och kontroll av hela databehandlingen återstår i etapp 2. |
| Trafikkällor | GA4 visar källa/medium och kampanjvärden, bland annat `google / organic`, `ig / social`, `fb / paid` och `ig / paid`. Betald Facebook- och Instagramtrafik hade samma numeriska kampanjvärde. Enhetlig UTM-standard saknas som beslutad rutin. Testlänkens tre UTM-parametrar fanns i skickad sidplats; korrekt attribuering av just testkampanjen i GA4 har inte verifierats. |
| Intern trafik, brist identifierad | Filtret Internal Traffic matchar `traffic_type = internal` och är i testläge. Listan för IP-regler är tom. Annan märkning via kod är ej kontrollerad. Inget separat utvecklartrafikfilter syntes. Felsökningstrafik från `tagassistant.google.com / referral` förekom i rapporten. Identifiering och säker uteslutning är inte verifierade. |
| Events och nyckelhändelser, inventerade | Vyn Senaste händelser visar samtliga 8 rader: `click`, `first_visit`, `form_start`, `generate_lead`, `page_view`, `scroll`, `session_start`, `user_engagement`. Alla visar Fuego Dance School som aktivt flöde under senaste 28 dagarna. Endast `generate_lead` har fylld stjärna i denna lista. Vyn Viktiga händelser listar `generate_lead` samt `purchase`; för `purchase` anges ”Ingen flödesdata upptäcktes”. Detta bekräftar inte genomförda köp eller kvaliteten på historiska leads. `form_submit`, video- och nedladdningshändelser syns inte bland de senaste händelserna trots aktiverade automatiska funktioner; det är inte i sig ett fel. |
| Grundinställningar | Sverigetid och svensk krona. Bransch: Hälsa, med varning i gränssnittet om möjliga begränsningar; lämpligheten är ej bedömd. |
| Lagring | Ursprungligen 2/14 månader med återställning på. Användarens bekräftelse och skärmbild 2026-12-05 visar sparat läge: händelsedata 2 månader, användaruppgifter 2 månader, återställning av. Vyn anger att ändringarna börjar gälla efter 24 timmar; faktisk gallring är inte separat verifierad. |
| Behörigheter | GA4-vyn visade skolans konto med Org. admin/Administratör och fem åtkomstgrupper från Ads. Användaren bekräftade att endast användaren har åtkomst i Google Ads och i GTM efter kontroll av konto/behållare. Ingen åtkomst ändrad. |
| Search Console | Egendom för `fuegodanceschool.se` finns och visar sökdata. Ingen GA4-länk finns. Trots vald tremånadersperiod visades endast 25–26 november: 13 klick, 178 exponeringar, CTR 7,3 %, genomsnittlig position 7. Orsaken till kort historik är inte fastställd; ingen SEO-trend kan bedömas utifrån detta. |
| Google Ads | Konto FuegoDS AB är länkat sedan 2025-12-15. Annonsanpassning var på vid inventeringen; användaren bekräftar 2026-12-05 att den stängts av och sparats enligt instruktion, med själva länken kvar. Ingen ny skärmbild har verifierats. Detta visar inte status för andra annonskopplingar eller att köp mäts. |
| Bokningsflöde | Inga villkor för domänlänkning var konfigurerade; Fuegos domän var endast föreslagen. Listan för oönskade hänvisningar saknade angivna domäner. Behov och möjligheter för Coursely är ej verifierade; inga domäner har lagts till. |
| Diagnostik | Google-taggen visade ”Taggen slutade skicka data” och hänvisade till 48 timmar. Efterföljande realtidsvy visade 2 `page_view`, 2 `user_engagement` och 1 `scroll`. Insamling pågår i egendomen, men diagnostikvarningens orsak är fortfarande oklar. Gränssnittet visade även att Google-taggen uppgraderats till en Taggstyrning-behållare; vyn med G-ID ska hållas isär från GTM-containern. |

### Samtyckestest på produktionssidan

| Läge | Observerat Analytics-anrop | `gcs` | Analytics-cookies på Fuegos domän |
| --- | --- | --- | --- |
| Före val, nytt inkognitobesök | `page_view` till rätt GA4-ID, HTTP 204 | `G100` | Inga observerade |
| Efter Tillåt nödvändiga och omladdning | Anrop observerat | `G100` | Inga observerade |
| Endast statistik godkänd | Anrop observerat | `G101` | `_ga` och `_ga_…` skapades |
| Statistik återkallad och omladdning | Anrop observerat | `G100` | Befintliga `_ga`-cookies kvar, även efter uppdatering av listan |

Kvarvarande cookies bevisar inte att de fortfarande läses eller används. Omedelbart beteende vid återkallande före omladdning och fullständig användning av identifierare har inte verifierats. Testerna är ingen generell GDPR-verifiering.

### Kvar innan etapp 1 kan avslutas

- [x] ~~Jämför lokala GTM/GA4-kopplingar och samtyckeskod med observerad produktion, utan kodändringar.~~
- [ ] Slutför inventering av variabler, mottagare och eventuella dubbla installationer.
- [x] ~~Granska GA4:s fullständiga event- och nyckelhändelselista.~~
- [ ] Dokumentera hur intern trafik och testtrafik ska identifieras och verifieras innan filter aktiveras.
- [ ] Sammanställ prioriterad åtgärdsordning med beslut om vad som hanteras i etapp 2–5.

**Klart när:** det finns dokumenterade observationer av vad som skickas, till vem och under vilka samtyckesval. Inställningar som inte gått att kontrollera är uttryckligen markerade.

### Lokal kod jämförd med produktion – 2026-11-28

Kontrollen utfördes på branchen `codex/marknadsforing-och-matning`. Källkoden och den installerade GTM-komponenten lästes; ingen applikationskod ändrades. Sökningen omfattade projektets GTM/GA4-installationer, samtyckeskommandon, cookiehantering och interntrafikmärkning. Befintligt test `node scripts/test-consent-bootstrap.mjs` kördes och passerade. Inget produktionsbygge eller någon server startades.

| Lokal implementation | Jämförelse med observerad produktion |
| --- | --- |
| `src/lib/gtm.ts` använder `GTM-5MHP987L` som reservvärde. Ett giltigt `NEXT_PUBLIC_GTM_ID` kan ersätta värdet vid bygge. | Reservvärdet matchar containern som Tag Assistant hittade. Den publicerade byggmiljöns inställning har inte inspekterats; produktions-ID:t är belagt genom webbläsartestet. |
| `src/app/[lang]/layout.tsx` renderar en `GoogleTagManager` utan villkor på samtycke. Den installerade komponenten i `node_modules/@next/third-parties/dist/google/gtm.js` laddar `gtm.js` via Next Script och lägger ett `gtm.js`-event i datalagret. | Förklarar att GTM och Base kan starta innan besökaren har valt. Tillsammans med Base-konfigurationen i GTM stämmer detta med observerade `collect`-anrop före val. |
| Layouten kör `CONSENT_MODE_BOOTSTRAP` med `beforeInteractive`. `src/lib/consentBootstrap.mjs` nekar initialt statistik, annonser och personalisering, tillåter funktionalitet/säkerhet och anger `wait_for_update: 500`. | Matchar samtyckestabellen vid initiering. Väntetiden är inte en blockering som väntar på besökarens godkännande. |
| Bootstrap läser `cookieConsent` och `cookiePreferences` i localStorage och köar ett tidigare sparat val före GTM-start. Okända eller trasiga värden ger inte godkännande i bootstrap-testet. | Förklarar den tidigare observerade samtyckesuppdateringen före initiering. Samtyckesvalet lagras i localStorage, så tom cookielista innebär inte att all webbplatslagring är tom. |
| `src/components/CookieConsent.tsx` skiljer på statistik och marknadsföring. Statistik styr `analytics_storage` och även `personalization_storage`; marknadsföring styr `ad_storage`, `ad_user_data` och `ad_personalization`. Valet skickas som consent update och ett `consent_update`-event. | Matchar övergången mellan `G100` vid nekande och `G101` vid enbart statistikgodkännande. Kopplingen mellan statistikval och personalisering bör bedömas mot informationen till besökaren i etapp 2. |
| Återkallande använder samma uppdatering och sparar det nya valet. Ingen radering av `_ga`-cookies eller avstängning av GTM-laddaren finns i den granskade samtyckeskoden. | Matchar att signalen återgår till `G100` men befintliga cookies ligger kvar efter omladdning. Detta fastställer inte om Google-taggen läser de kvarvarande identifierarna; det kräver separat kontroll. |
| `src/components/Footer.tsx` öppnar inställningarna genom `openCookieSettings()`. | Matchar återöppningen via sidfoten under produktionstesterna. |
| Ingen direkt `GoogleAnalytics`-komponent, separat `gtag/js`-laddare, GA4-`config` eller hårdkodat `G-50ZS3FYVBM` hittades i granskad applikationskod. `gtag` används för samtycke och initialisering, inte som en separat GA4-installation. | GA4-destinationen konfigureras i den externt publicerade containern enligt skärmbilderna. Ingen extra direktinstallation har identifierats lokalt. Detta utesluter inte injektion från externa widgetar eller andra publicerade inställningar. |
| Layouten innehåller även en separat `noscript`-iframe till samma GTM-ID. | Den gäller besök utan JavaScript och är inte i sig belägg för dubbelladdning i våra tester med JavaScript. Beteende utan JavaScript är inte testat. |
| Ingen märkning med `traffic_type` hittades i granskad applikationskod. | Tillsammans med tom IP-regellista finns ingen identifierad implementation för interntrafikmärkning. Faktisk filterverifiering återstår. |

**Slutsats:** den lokala implementationen förklarar de observerade samtyckesflödena och containervärdet. Ingen kodavvikelse som förklarar diagnostikvarningen har fastställts. Jämförelsen bevisar inte att hela den publicerade versionen är identisk med den lokala koden. GA4-/GTM-inställningar, externa skript och beteendet utan JavaScript omfattas inte fullt ut av denna kodkontroll. Huvudpunkterna om fullständig inventering och dubbelladdning förblir öppna tills deras återstående delar har verifierats.

### Variabler, mottagare och dubbla installationer – pågående inventering

Lokal del och GTM:s visade variabellista med definitioner granskade 2026-11-28. Huvudpunkten förblir öppen för återstående tagginställningar och externa/runtime-delar. Inga externa formulär skickades eller köp genomfördes.

#### Variabler och händelser i lokal kod

| Källa | Innehåll | Status |
| --- | --- | --- |
| GTM-ID | `NEXT_PUBLIC_GTM_ID`, med reservvärde `GTM-5MHP987L` | Kod inventerad; produktionsvärde observerat i tidigare test. |
| Samtycke | `cookieConsent`, `cookiePreferences`, `__fuegoConsentBootstrapped`; consent-kommandon samt `consent_update` | Lokala samtyckessignaler. Händelsen `consent_update` innehåller inga extra formulärfält i koden. |
| Öppet hus | `generate_lead`, `form_id: open_house`, `course_interest_count: draft.courses.length` | Händelsebyggaren skickar bara dessa tre fält. Namn, e-post, meddelande och registrerings-ID ingår inte i detta eventobjekt. |
| Villkor för lead | Godkänt statistiksamtycke, serverresultat av typen `created` och deduplicering per registrerings-ID i sessionStorage | Kodkontrollerat. Verklig anmälan testades inte på nytt. GTM-definitionerna har verifierats mot koden enligt nedan. |
| GA4 automatiska fält | Bland annat sidplats, sidrubrik, hänvisning och tekniska fält | Observerade i tidigare anrop. GA4/GTM:s fullständiga inställningar för automatisk mätning och eventuella extra fält är inte inventerade. |

#### Externa mottagare och laddningar

| Mottagare | Lokal koppling och dataflöde | Avgränsning |
| --- | --- | --- |
| Google Tag Manager / GA4 | GTM-script och separat noscript-iframe i layouten; observerad insamling till `region1.google-analytics.com/g/collect`, ID `G-50ZS3FYVBM` | Destinationen finns i GTM, inte hårdkodad i GA4-konfiguration i applikationen. |
| Google Ads | Länk och annonsanpassning observerade i GA4 | Ingen separat Ads-pixel hittad i lokal applikationskod. Server-/produktkoppling är inte samma sak som ett observerat webbläsaranrop till Ads. |
| Coursely | `app.coursely.se/scripts/activityLoader.js` laddas på kurssidan och eventsidan via två komponenter | Komponenten villkorar inte laddningen på analyssamtycke. Skriptets egna mottagare, parametrar och eventuell Analytics-installation är ej verifierade. |
| Cloudflare Turnstile | Webbläsarskript på öppet hus; servervalidering via Turnstile Siteverify | Formulärskydd, separat från marknadsföringsmätning. Exakta uppgifter som tredjepartsskriptet behandlar är inte kartlagda här. |
| Google Apps Script för öppet hus | Servern skickar registreringsuppgifter, bland annat namn, e-post, val, meddelande och registrerings-ID, till konfigurerad Apps Script-mottagare | Separat verksamhetsflöde, inte GA4-event. Produktionskonfiguration och mottagande lagring har inte inspekterats i denna inventering. Hemliga värden dokumenteras inte. |
| Nyhetsbrevets webhook | `/api/newsletter` vidarebefordrar e-post, språk, källa, samtyckesflagga och tidpunkt till miljökonfigurerad webhook | Faktisk produktionsadress och aktivering är ej verifierade. Inte GA4. |
| Behold / Instagram-bilder | Servern hämtar feed från `feeds.behold.so`; bilder renderas med `unoptimized` och hämtas av webbläsaren från URL:er i feeden | De aktuella bilddomänerna kan variera och kräver nätverksinventering. Sociala länkar i sig är inte pixlar. |
| Google Fonts | Extern CSS-import i `globals.css`; även Next Font används i layouten | Fontladdning är separat från Analytics. Webbläsarens faktiska fontanrop är ej inventerade. |
| Formspree, Google Maps och Gemini | Kontaktkomponenten innehåller Formspree/Maps; chatkomponenten anropar lokal API-route som använder Gemini | Inga referenser som monterar Contact/ChatBot hittades i nuvarande routes/komponenter vid sökningen. Beskrivs som befintlig kod, inte bekräftat aktiva sidflöden. |

#### Dubbelladdning: resultat och kvarvarande kontroller

- Ingen extra direkt GA4-installation, Meta `fbq`-pixel eller lokal Analytics-proxy hittades i den granskade applikationskoden.
- GTM har en renderingsplats för JavaScript i layouten. Noscript-iframe är ett separat fall utan JavaScript och förklarar inte ensam dubbla initieringsposter i JavaScript-testet.
- Coursely laddas med ID `coursely-activity-loader` på kurssidan och `coursely-events-loader` på eventsidan. Båda använder samma externa skript men olika skydd mot omladdning. Navigation mellan sidorna kan därför lägga till skriptet igen. Det är en möjlig dubbelladdning av bokningswidgetens skript, inte belagd dubbel GA4-mätning.
- Den andra GTM-liknande vyn med G-ID uppgav en automatisk uppgradering av Google-taggen. Den är inte i sig bevis för en extra installerad GTM-container.
- [x] ~~Granska GTM:s visade variabellista och de två DLV-definitionerna.~~ Fem inbyggda variabler: Event, Page Hostname, Page Path, Page URL och Referrer. Två användardefinierade datalagervariabler, båda version 2: `DLV - course_interest_count` läser `course_interest_count` och refereras av lead-taggen; `DLV - form_id` läser `form_id` och refereras av lead-taggen och dess utlösare. Inget standardvärde visas i sammanfattningarna. Fältnamnen matchar lokal kod. Ingen faktisk formulärsändning behövdes för denna definitionskontroll.
- [x] ~~Granska de visade inställningarna för automatisk upptäckt av händelser.~~ Skärmbilden för Base visar aktiverat: sidvisningar vid historikändring, scrollningar, utgående klick, formuläråtgärder, videoengagemang och filnedladdningar. Detta visar konfiguration, inte att varje händelsetyp fungerar i verkliga flöden. Eventuella inställningar utanför bildens utsnitt är inte verifierade. Automatisk formulärsändning ska inte likställas med en sparad anmälan.
- [x] ~~Granska inställningen för användartillhandahållna data.~~ Reglaget ”Tillåt datafunktioner som tillhandahålls av användaren” är avstängt. Både Base och öppet hus-taggen anges som berörda. Den röda texten beskriver följden av avstängningen, inte ett belagt installationsfel. Kontrollen omfattar denna funktion; den bevisar inte att andra parametrar, URL:er eller externa skript saknar personuppgifter.
- [x] ~~Kontrollera förekomst av `gtm.js` och separat `gtag/js` på startsida och kurssida.~~ Båda visade vardera en `gtm.js?id=GTM-5MHP987L`, status 200, och ingen separat `gtag/js`. Kurssidans rad hämtades från minnescache. Tidigare uppgifter om ”eventsidan” gällde enligt senare förtydligande startsidans sektion `/sv/#events` och räknas inte som separat sidtest. Ingen separat sådan laddare observerades på testade sidor; detta utesluter inte andra mätimplementationer eller andra mottagare.
- Separata `/sv/events/` öppnades därefter och visade ett `collect`-anrop med skolans GA4-ID och status 204. Dess sidplats, GTM-antal och separat `gtag/js` verifierades inte färdigt. Användaren prioriterade startsidans eventsektion, som används mest; full kontroll av separata eventsidan är lägre prioriterad.
- [x] ~~Verifiera ett utgående bokningsklick från startsidans eventsektion.~~ Med Network-loggen bevarad vid navigation observerades `en = click`, `tid = G-50ZS3FYVBM`, `dl = https://fuegodanceschool.se/sv/` och `ep.link_url = https://app.coursely.se/fuego-dance-school/activity/bachata-beginner-workshop`. Visad lista innehöll anrop med status 204. Det tidigare delade sidvisningsanropet gick till `region1.google-analytics.com/g/collect`. Klickets mottagardomän kontrollerades inte separat; GA4-ID och länkparametern är verifierade. Detta är ett observerat klick, inte en bokning eller ett generellt test av alla eventlänkar. Markeringen som nyckelhändelse är ej kontrollerad.
- Kvar: inventera faktiska Analytics-mottagare/ID:n på sidorna och eventuella extra laddningar genom externa widgetar. Bekräfta eventsidans antal GTM-laddningar. Huvudpunkten är fortfarande delvis genomförd.

Senare återrapportering: på kurssidan fanns ett enda `collect`-anrop med `tid = G-50ZS3FYVBM` och en `activityLoader`-laddning vid omladdning. Ingen ny `activityLoader`-rad observerades under det efterföljande navigationstestet. Exakt navigationsväg och eventsidans montering bekräftades inte; därför är den möjliga extra scriptladdningen i koden inte vare sig reproducerad eller definitivt utesluten. Ingen dubbel GA4-installation har observerats på start- eller kurssidan. Kartläggning av andra typer av externa mätanrop är inte komplett.

### Föreslagen åtgärdsordning efter nulägesgranskningen

Användaren har godkänt den föreslagna åtgärdsordningen. Inga tekniska inställningar ändras genom detta beslut. Detaljbeslut om datakategorier, lagring och annonsering återstår. Etapp 1 är ännu inte helt avslutad; öppna verifieringar kvarstår.

1. **Etapp 2: bestäm mätningens ändamål och samtyckesmodell.** Ta ställning till planens förslag om blockering av Analytics före godkännande, återkallande/cookiehantering, statistik kontra personalisering och behovet av annonsanpassning i Ads-kopplingen. Bestäm motiverade lagringstider. Nuvarande testresultat är inte en juridisk verifiering.
2. **Dokumentera intern- och testtrafik innan filter aktiveras.** Identifiera skolans egna miljöer och eventuell IP-baserad märkning utan att lagra IP-adresser i denna plan. Validera märkningen i testläge och att externa besök inte träffas. Hantera utvecklartrafik separat. Aktivera inte uteslutning innan testet är klart.
3. **Etapp 3: fastställ mätdefinitioner och UTM-standard.** Håll utgående bokningsklick skilt från bekräftat lead och köp. Befintliga automatiska events ska återanvändas där det passar, utan dubblering. Välj läsbara kampanjnamn och dokumentera kopplingen till annonsplattformens ID:n.
4. **Search Console: planera kopplingen till GA4 och följ upp historiken.** Egendomen finns; skapa inte en dubblett. Orsaken till endast två synliga datadagar är fortfarande oklar.
5. **Etapp 4–5: verifiera Coursely och resterande externa flöden.** Kontrollera stöd för samtycke, kampanjkoppling och verifierade bokningsresultat före domänlänkning eller hänvisningsundantag. Separata eventsidan är lägre prioriterad enligt användaren. Gör slutlig nätverksinventering av andra mättjänster; begränsade `collect`-/laddartester ersätter inte den.
6. **Dashboard först efter verifierad mätning.** Börja med trafik, engagemang, utgående bokningsklick och leads. Redovisa köp först när de kan verifieras. Följ upp diagnostikvarningen separat; aktuell insamling har observerats, men varningens orsak är inte klarlagd.

**Nästa kontroll:** slutför återstående nätverksinventering eller avgränsa uttryckligen vad som lämnas till etapp 4–5, och sammanställ sedan prioriterad åtgärdsordning. Event-/nyckelhändelselistan är inventerad. Ett saknat `gtag/js` bevisar inte att externa widgetar saknar mätning. Ingen HAR-export med cookie-/formulärvärden behövs.

## Etapp 2 – Bestäm ändamål och integritetskrav

- [x] ~~Dokumentera ändamålen: förbättra hemsidan, mäta anmälningar/bokningar och utvärdera kampanjer.~~ Se avgränsning nedan.
- [ ] Bestäm vilka uppgifter som behövs för varje ändamål och ta bort övriga.
- [ ] Bedöm rättslig grund för personuppgiftsbehandling och samtyckeskrav för lagring/läsning i besökarens enhet.
- [ ] Separera statistik från annonseringsändamål i samtyckeslösningen där det behövs.
- [ ] Säkerställ tydliga val, möjlighet att neka och lättillgängligt återkallande.
- [ ] Dokumentera lagringstid, åtkomst, leverantörsavtal och eventuella tredjelandsöverföringar.
- [ ] Uppdatera integritets- och cookieinformation så att den motsvarar den faktiska insamlingen.
- [ ] Bestäm rutin för radering, återkallat samtycke och förfrågningar om personuppgifter.

### Dokumenterade ändamål

- **Förbättra hemsidan:** förstå vilka sidor och vägar som används och var besökare lämnar flödet, genom aggregerad trafik, engagemang och definierade interaktioner.
- **Mäta verksamhetsresultat:** skilja intresse (bokningsklick) från bekräftade öppet hus-anmälningar och verifierade bokningar. Redovisa osäkerheter när systemen inte kan kopplas samman.
- **Utvärdera marknadsföring:** jämföra kanaler och namngivna kampanjer utifrån trafik och verifierade resultat; koppla kostnader först när tillförlitlig kostnadsdata finns.

**Beslutad omfattning för första versionen:** användaren har godkänt statistik och kampanjuppföljning med fokus på kampanj → bokningsklick → bekräftad anmälan eller verifierad bokning. Remarketing, beteendebaserade annonsmålgrupper, individuell profilering, användartillhandahållna data och sessionsinspelning lämnas utanför första versionen. Eventuell framtida utökning kräver ett nytt omfattningsbeslut och bedömning av förutsättningarna.

Befintlig Ads-annonsanpassning var på vid inventeringen. Användaren bekräftar 2026-12-05 att ”Aktivera anpassade annonser” i länken till FuegoDS AB har stängts av och sparats enligt instruktion; själva Ads-kopplingen behålls. Agenten har inte ändrat inställningen eller granskat en ny skärmbild. Vanlig annonsering och uppföljning av kampanjresultat ingår fortfarande i målbilden. Andra produkt-/annonsinställningar är inte automatiskt verifierade genom detta.

- [x] ~~Stäng av annonsanpassning i GA4:s länk till FuegoDS AB och behåll produktkopplingen.~~ Genomfört enligt användarens bekräftelse 2026-12-05.

### Föreslagna uppgifter per ändamål

| Ändamål | Uppgifter för första versionen | Begränsning |
| --- | --- | --- |
| Förbättra hemsidan | Sidplats utan identifierande parametrar, sidrubrik, språk, enhetstyp, engagemangstid och definierade scroll-/navigationshändelser | Rapportera aggregerat. Ingen sessionsinspelning eller formulärfritext. |
| Mäta intresse | Klickhändelse, definierad knapp/placering, rensad destinationslänk och formulärtyp vid formulärstart | Utgående klick är inte en bokning. Alla råa URL-parametrar behöver inte sparas. |
| Mäta resultat | Bekräftad anmälan, formulär-/event-ID, verifierad bokningshändelse och värde/valuta när integrationen stödjer det | Minimalt deduplicerings-ID bedöms vid integrationsdesign. Namn, e-post, telefon och meddelanden hör till verksamhetssystemet, inte Analytics. |
| Utvärdera marknadsföring | Källa, medium, kampanj och vid behov annons-/innehålls-ID samt kampanjkostnad | Ingen personinformation i UTM-parametrar. Kostnad per bokning förutsätter verifierade bokningar. |

Tabellen är ett underlag för fortsatt dataminimering. Tekniska identifierare och automatiska fält i GA4 behöver fortfarande bedömas, liksom retention och mottagare. Checklistans punkt om att välja uppgifter och ta bort övriga är därför inte färdig.

### Beslutad samtyckesmodell – lokalt implementerad, ej publicerad

Detaljerad arbetsordning, berörda koddelar, testmatris och publiceringskriterier finns i [Genomförandeplan för samtycke](SAMTYCKE-GENOMFORANDEPLAN.md). Lokal implementation är genomförd 2026-12-05 efter användarens instruktion. [Testprotokollet](SAMTYCKE-TESTRESULTAT.md) skiljer automatiskt verifierade resultat från kvarvarande webbläsar-/produktionskontroll. Ingen publicering eller GTM-ändring har genomförts av agenten.

Användaren har uttryckligen godkänt följande beteende. Beslutet dokumenteras i planeringsfasen; tekniska ändringar och publicering har inte genomförts.

| Tillstånd | Krav |
| --- | --- |
| Före val | Inga Analytics-mätanrop och inga statistikcookies. |
| Endast nödvändiga | Analytics förblir avstängt. Hemsida och bokning ska fungera utan statistiksamtycke. |
| Statistik godkänd | Beslutade sidvisningar, engagemang och klick/resultat får mätas. Ingen aktivering av remarketing eller annonsanpassning genom statistikvalet. |
| Statistik återkallad | Stoppa fortsatt Analytics-insamling och rensa befintliga Analytics-cookies för skolans domän, inklusive relevanta domän-/sökvägsvarianter. |
| Återbesök | Respektera sparat val före mätstart; nekat samtycke får inte kringgås vid omladdning eller intern navigation. |

Målbilden motsvarar grundläggande samtyckesstyrning för Analytics. Implementationen måste också hantera redan inlästa taggar vid återkallande; att bara blockera nästa scriptladdning räcker inte som verifiering.

Kvar inför genomförandet:

- [ ] Välj teknisk blockering som hindrar Analytics-anrop även före val och efter nekande. Granska även GTM:s noscript-fall och externa integrationer.
- [ ] Specificera och verifiera stopp av redan startad mätning vid återkallande, cookie-rensning samt beteende utan manuell omladdning.
- [ ] Anpassa banner, kategorier och texter till de funktioner som faktiskt används. Nuvarande marknadsföringsval får inte beskriva funktioner som saknas i första versionen.
- [ ] Anpassa befintlig Ads-annonsanpassning och kopplingen mellan statistik och `personalization_storage` till beslutad omfattning.
- [ ] Verifiera att kursbokning och anmälan fungerar även när statistik nekas och att deras event inte skickas i efterhand utan stöd i beslutad modell.
- [ ] Dokumentera giltighetstid/version för sparat val och när ett nytt val behöver begäras.
- [ ] Bestäm separat rutin för eventuell radering av redan insamlade uppgifter och personuppgiftsförfrågningar. Återkallande av framtida mätning innebär inte automatiskt historisk radering.

Checklistans övergripande integritets- och genomförandepunkter förblir öppna tills respektive krav har uppfyllts. Juridisk bedömning och lagringsregler för andra system än GA4 är ännu inte färdiga.

### Beslutad lagring för GA4 – inställningar genomförda

Användaren har godkänt följande målbild för första versionen:

| Inställning | Beslut |
| --- | --- |
| Detaljerade händelsedata | 2 månader |
| Användaruppgifter | 2 månader |
| Återställ lagringstid vid ny aktivitet | Avstängt |
| Långsiktig uppföljning | Aggregerade rapporter om trafik och kampanjresultat i första hand; ingen automatisk rådataexport för att kringgå retentionen. |

**Motivering:** första versionen använder veckovis och månadsvis uppföljning för att förbättra hemsidan och utvärdera kampanjer. Något konkret behov av längre användar-/händelsehistorik är inte identifierat. Ett framtida behov ska dokumenteras och bedömas innan tiden förlängs. GA4:s retention är inte en garanti för anonymitet eller full GDPR-efterlevnad och påverkar inte de flesta aggregerade standardrapporter.

- [x] ~~Besluta målbild för GA4:s lagringstid och återställning.~~
- [x] ~~Genomför GA4-ändringarna och verifiera sparat resultat.~~ Användaren bekräftar sparande och skärmbilden 2026-12-05 visar 2 månader för båda datatyperna, avstängd återställning och inaktiv Spara-knapp. Ändringen gjordes av användaren. Gränssnittet anger att inställningsändringarna börjar gälla efter 24 timmar; detta är inte bevis på att historisk gallring redan är slutförd.
- [ ] Granska Analytics-cookies livslängd separat; GA4:s serverretention bestämmer inte automatiskt cookiernas utgångstid eller samtyckets giltighetstid.
- [ ] Fastställ separata lagrings-/raderingsregler för anmälningar, bokningar, nyhetsbrev, serverloggar och eventuella framtida exporter. Inga sådana perioder beslutas automatiskt av GA4-valet.

Underlag: [IMY om lagringstid](https://www.imy.se/vanliga-fragor-och-svar/hur-lange-far-man-spara-uppgifter/) och [Google om GA4-retention](https://support.google.com/analytics/answer/7667196).

Skicka inte namn, e-post, telefonnummer, formulärmeddelanden eller andra identifierande fritextvärden till GA4. Granska även URL:er, sidtitlar och parametrar. Pseudonyma ID:n är inte automatiskt anonyma. En egen server ersätter inte integritetskraven.

**Klart när:** insamling, samtycke, dokumentation och lagring stämmer överens. Juridiska frågor som kräver ytterligare bedömning är lösta innan berörd behandling aktiveras.

### Granskning av befintlig integritetsinformation

Lokala svenska och engelska `privacyPolicyTranslation.json`, svenska `cookieTranslation.json` och renderingen i `PrivacyPolicyClient.tsx` granskade 2026-11-28. Publicerad text har inte kontrollerats på nytt. Webbplatsens texter ändrades inte; checklistans punkt om uppdaterad information förblir öppen.

**Finns redan:** ansvarigt bolag, organisationsnummer, kontaktväg, beskrivning av localStorage för samtyckesvalet, Google/GTM, möjlighet till återkallande via sidfot, rättigheter och klagomål till IMY. Användaren har bekräftat att bolagsuppgifterna nedan är aktuella; ingen separat registerkontroll har gjorts.

**Bekräftade bolags- och kontaktuppgifter:** FuegoDS AB, org.nr 559325-8550, Doktor Allards Gata 68, Göteborg, e-post info@fuegodanceschool.se. Dessa avser bolaget/personuppgiftsansvarig. Dansskolans besöksadress är enligt användaren Doktor Westrings gata 14D och ska inte ersätta bolagsadressen i policyn av misstag.

| Lucka eller avvikelse | Underlag för kommande uppdatering |
| --- | --- |
| Samtycke kontra verklig insamling | Texten säger analys med samtycke men förklarar inte observerade Analytics-anrop före val/vid nekande. Publicera inte löften om blockering förrän den beslutade implementationen har verifierats. |
| Marknadsföring | Både banner och policy beskriver annonsering baserad på besök. Anpassa dem till beslutad första version utan remarketing, samtidigt som befintlig Ads-annonsanpassning hanteras tekniskt. |
| Uppgifter och ändamål | Precisera sidvisningar, tekniska identifierare, engagemang, trafikkällor, klick och leads. Skilj formulärens personuppgifter från Analytics-mätning. |
| Lagring | Retention, cookies livslängd, giltighet för sparat samtycke och raderingskriterier saknas i texterna. Tvåmånadersinställningar är sparade enligt skärmbild 2026-12-05; beakta ikraftträdandet efter 24 timmar när text uppdateras. Cookie- och övriga verksamhetsregler behöver specificeras separat. |
| Andra verksamhetsflöden | Beskriv relevant behandling för öppet hus, Coursely och nyhetsbrev, inklusive mottagare/roller, ändamål, rättslig grund och lagring. Inventeringen av hosting/loggar och övriga aktiva leverantörer behöver färdigställas. |
| Överföringar | Allmän formulering om Googles skyddsåtgärder ersätter inte kontroll av faktisk avtalsmotpart, överföringsgrund och hur information om skyddet kan erhållas. Inga obekräftade garantier om EU-lagring. |
| Nödvändig lagring | Skilj undantaget från samtycke enligt cookie-reglerna från rättslig grund för eventuell personuppgiftsbehandling enligt GDPR. Berättigat intresse ska inte användas som generell förklaring för alla nödvändiga tekniker. |
| Återkallande och rättigheter | Förklara stopp av framtida samtyckesbaserad behandling, att tidigare laglig behandling inte blir olaglig genom återkallandet och separat rutin för raderingsbegäran. Matcha faktiskt implementerat beteende. |
| Banner | Gör ändamålen konkreta redan i första lagret. Uttryck som ”din upplevelse”, ”relevant innehåll” och ospecificerade marknadsföringspartners behöver ersättas med information som motsvarar den faktiska omfattningen. |

Underlag: [PTS om kakor och samtycke](https://pts.se/internet-och-telefoni/kakor-cookies), [GDPR artikel 13 hos IMY](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/dataskyddsforordningen-i-fulltext/) och [riktlinjer om öppenhet hos IMY](https://www.imy.se/globalassets/dokument/riktlinjer-om-oppenhet-och-information-till-registrerade.pdf).

### Öppet hus – uppgifter från verksamheten

Användaren uppger att endast användaren har åtkomst till anmälningarna och att de raderas 3–6 månader efter anmälan. Detta dokumenteras som beskriven nuvarande rutin, inte som tekniskt verifierad gallring eller fastställd rättslig bedömning.

**Bekräftat ändamål:** praktisk uppföljning inför öppet hus. Användaren uppger ingen användning efter genomfört öppet hus. Uppgifterna används enligt denna beskrivning inte för senare kursreklam eller nyhetsbrev. Skilj verksamhetens kontaktuppgifter från separat Analytics-mätning av bekräftad anmälan.

**Beslutad gallringsprincip:** radera anmälningsuppgifterna i Google Sheets efter att respektive öppet hus har genomförts. Detta ersätter den tidigare uppgivna rutinen på 3–6 månader efter anmälan i målbilden. Ingen faktisk radering eller automatisk gallring har utförts i detta steg. Rutinen behöver kopplas till respektive tillfälle, ha ansvarig person (användaren) och ange praktisk tidpunkt/kontroll så att uppgifterna inte blir liggande. Inställda tillfällen och avanmälningar behöver också en rutin.

- Lagringsplats: användaren bekräftar Google Sheets. Anmälningarna innehåller bland annat namn och e-postadress. Endast användaren har åtkomst enligt tidigare uppgift. Eventuella exporter, e-postkopior och säkerhetskopior är inte inventerade.
- Gallring: beslut att radera efter respektive genomfört öppet hus. Specificera praktisk tidpunkt och verifiering. Klargör eventuell versionshistorik, exporter och andra kopior samt hur leverantörens raderings-/återställningsfunktioner hanteras; borttagning av en rad är inte i sig verifierad radering av alla historiska kopior.
- Beslutad GA4-retention på 2 månader är separat och ändrar inte automatiskt verksamhetens lagring av anmälningar.

### Google Workspace – pågående avtalskontroll

Användaren bekräftar Google Workspace Business Standard. Cloud Data Processing Addendum/Ändring avseende databehandling för Cloud visades först som ”Har inte godkänts”. En senare skärmbild bekräftar godkännande av skolans konto den 28 november 2026. Statusen är därmed verifierad genom Admin-vyn; agenten har inte accepterat avtalet. Exakt accepterad avtalsversion har inte arkiverats eller verifierats mot fulltext; den specifika Admin-avtalslänken gick inte att läsa via webverktyget.

- [x] ~~Verifiera Workspace-abonnemang och godkännandestatus för Cloud-databehandlingstillägget.~~
- [ ] Dokumentera avtalsversion och slutför kontroll av underbiträden, överföringsförutsättningar och eventuella dataregionsinställningar. Godkännandet är inte en fullständig verifiering av dessa delar.

Certifieringsvalet för kunder med faktureringsadress utanför EMEA och HIPAA-tillägget är separata frågor och har inte dokumenterats som godkända. De ska inte aktiveras slentrianmässigt. Knappen ”Avbryt” under det redan godkända Cloud-tillägget lämnades utan instruktion att använda den; godkännandet ska inte återkallas som en navigationsåtgärd.

Vid behov verifieras även huvudavtal/återförsäljaravtal. Med svensk faktureringsadress är det särskilda certifieringsvalet för kunder utanför EMEA inte tillämpligt enligt villkoret som visas. Faktureringslandet är ännu inte separat verifierat.

Länkar till datacenter, certifieringar eller underbiträden bevisar inte att skolans data lagras enbart inom EU. Workspace-kontrollen ersätter inte avtalskontroll för Analytics, Ads eller andra tjänster. Tomma fält för dataskyddsombud/representant betyder inte i sig att skolan måste utse dessa roller.

Underlag: [Googles avtals- och efterlevnadsöversikt](https://knowledge.workspace.google.com/admin/compliance/google-workspace-legal-and-compliance) och [Cloud Data Processing Addendum](https://cloud.google.com/terms/data-processing-addendum/).

### Google Analytics – databehandlingsvillkor

Användarens skärmbild från kontoinformation bekräftar att villkoren för databehandling för Analytics-kontot godkändes den **7 november 2025**. Vyn benämner villkoren som Google Ads databehandlingsvillkor för användningen av Analytics. Inget nytt godkännande behövde göras i denna kontroll och agenten har inte ändrat inställningar.

- [x] ~~Kontrollera Analytics-kontots godkännandestatus för databehandlingsvillkor.~~
- [x] ~~Kontrollera organisationens rättssubjekt och primär aviseringskontakt via ”Hantera DPT-kontakter”.~~ Vyn visar FuegoDS AB som juridisk person. Kontaktlistan var först tom; efter användarens uppdatering visar skärmbilden Mikael Daskalou, info@fuegodanceschool.se, bolagets gatuadress och rollen Primär kontakt. Ändringen gjordes av användaren, inte agenten. Vyn anger att kontakterna gäller Analytics, Taggstyrning, Optimize, Attribution och enkäter; det bevisar inte att alla dessa produkter används. Ingen roll som dataskyddsombud eller EES-representant har registrerats enligt visad lista. Ort/postnummer syns inte i adressammanfattningen och är inte verifierade i kontaktformuläret.
- [ ] Slutför kontroll av tillämplig avtalsversion, mottagare och överföringsförutsättningar. Ett registrerat godkännande är inte en fullständig bedömning av all behandling eller samtyckeskonfiguration.

### Analytics – frivillig datadelning med Google

Skärmbilderna visar följande nuläge: ”Produkter och tjänster från Google” av, ”Bidrag till modellering och företagsinsikter” på, ”Teknisk support” på och ”Rekommendationer för ditt företag” på.

Användaren bekräftar ”färdigt” efter instruktion att avmarkera och spara de tre påslagna alternativen. Uppdaterat läge enligt användarens bekräftelse: samtliga fyra frivilliga delningsalternativ av. Ingen skärmbild efter sparande har granskats. Ändringen utfördes av användaren. Teknisk support kan omprövas vid ett konkret supportärende. Ingen grundmätning behöver tas bort för denna avgränsning, men funktioner för delade insikter och supportåtkomst påverkas. Separat Google Ads-länk och annonsanpassning påverkas inte automatiskt och kvarstår som egen åtgärd.

- [x] ~~Anpassa kontots fyra frivilliga datadelningsalternativ till beslutad begränsad omfattning.~~ Genomfört enligt användarens bekräftelse 2026-11-29.

Underlag: [Googles beskrivning av datadelning](https://support.google.com/analytics/answer/1011397?hl=sv). Detta är dataminimering utifrån skolans mål, inte ett påstående att samtliga frivilliga alternativ måste vara av enligt GDPR.

### Nyhetsbrev – bekräftad lagring och önskad modul

Användaren bekräftar att nyhetsbrevsregistreringen är kopplad till Google Sheets och önskar en mer synlig anmälningsmodul för att fler ska prenumerera på e-post. Innehållet ska vara kursstarter, workshops och event. Planerad första utskicksmetod är manuell e-post från användarens brevlåda med mottagare i hemlig kopia (BCC). Utskicken sker vid aktuella tillfällen, utan fast intervall. Utformning (sektion, modal eller annat) är inte bestämd. Ingen modul har byggts och inga utskick har skickats av agenten.

**Godkänd text som underlag inför genomförande:** ”Få mejl från Fuego Dance School om kursstarter, workshops och event. Vi skickar vid aktuella tillfällen, utan fast utskicksintervall. Du kan när som helst avsluta prenumerationen genom att svara ’Avregistrera’.” Texten är inte publicerad.

**Godkänd lagringsprincip:** aktiva prenumerationer behålls medan nyhetsbrevet används och prenumerationen är aktuell. Utskicken upphör när personen avregistrerar sig. Detta är inte ett beslut om obegränsad lagring: rutin för kontroll av fortsatt behov, upphörd nyhetsbrevsverksamhet, radering och eventuell separat dokumentation av samtycke/spärr behöver fortfarande fastställas. Inga personuppgifter har raderats i detta planeringssteg.

- Nyhetsbrevet är ett separat ändamål från öppet hus och webbstatistik. En öppet hus-anmälan eller godkända statistikcookies utgör inte i sig en nyhetsbrevsanmälan.
- Dokumentera tydligt vilken typ av e-post prenumeranten anmäler sig till och hur personen kan avsluta prenumerationen. Funktion och dokumentation behöver fungera innan en ny modul publiceras.
- Specificera hantering av prenumerationsbevis, avregistrering och eventuell separat spärrlista. Besluta lagringstid/regel för aktiva, inaktiva och avslutade prenumerationer. Öppet hus-gallring och GA4:s tvåmånadersregel överförs inte automatiskt till nyhetsbrevet.
- Användaren bekräftar att endast användaren har åtkomst till nyhetsbrevsarket och att Gmail ska användas för manuella BCC-utskick via företagets konto. Att kontot omfattas av Google Workspace samt tillämpliga avtalsförutsättningar och e-postsystemets lagring är inte verifierat; uppgiften ”företagets” räknas inte ensam som avtalsverifiering.
- Kvar att fastställa: eventuell bekräftelse av e-postadress och den praktiska rutinen för avregistrering/radering. Befintlig kods samtyckesflagga är inte ensam ett verifierat prenumerationsbevis.
- Vid manuell BCC-start: dokumentera aktiv anmälan med tidpunkt, källa och vilken text/version personen såg. Lägg inte automatiskt till öppet hus-anmälda. Använd skolans egen adress i Till-fältet och prenumeranterna i BCC; kontrollera mottagarfälten före varje utskick.
- Varje utskick ska tydligt identifiera skolan och erbjuda en fungerande väg att avregistrera sig, exempelvis att svara på mejlet. Ta bort avregistrerade från den aktiva utskickslistan före nästa utskick och förhindra återimport från äldre listor. Den praktiska rutinen och eventuell minimal spärrinformation behöver specificeras. BCC skyddar adresser mellan mottagarna men ersätter inte samtycke, information eller gallring; skickade meddelanden innebär också kopior i e-postsystemet.
- Underlag: [IMY om hemlig kopia](https://www.imy.se/vanliga-fragor-och-svar/maste-vi-anvanda-dold-kopia-funktionen-nar-vi-skickar-e-post-till-flera/) och [marknadsföringslagen, särskilt 19–20 §§](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/marknadsforingslag-2008486_sfs-2008-486/).
- Önskemålet gäller e-postprenumeration. Det ändrar inte tidigare beslut att webbremarketing och beteendebaserade annonsmålgrupper ligger utanför första versionen.

**Beslutad manuell avregistreringsrutin:** prenumeranten kan svara ”Avregistrera” på utskicket. Användaren hanterar svaret och tar bort personen från den aktiva utskickslistan före nästa utskick. Varje utskick ska utgå från den aktuella listan i Google Sheets, aldrig återanvända mottagarlistan i ett gammalt skickat mejl. Rutinen är godkänd som plan, men praktiskt genomförande har inte testats. Separat behov, omfattning och lagringstid för samtyckesbevis och eventuell minimal spärrinformation återstår att besluta; fullständig historisk radering är inte verifierad.

**Nästa steg:** kontrollera databehandlingsvillkor och kontaktuppgifter i Analytics på kontonivå, separat från Workspace. Underlag: [Googles Analytics-anvisning för Data Processing Terms](https://support.google.com/analytics/answer/3379636). Slutför därefter återstående leverantörs-/överföringskontroller och rutiner för gallring och samtyckesbevis. Bolags- och kontaktuppgifter är bekräftade av användaren enligt ovan.

## Etapp 3 – Fastställ mätplanen

Följande är förslag. Namn och parametrar fastställs efter inventeringen för att undvika dubblering av befintlig GA4-mätning.

| Händelse | Utlösning | Tillåtna exempel på uppgifter | Betydelse |
| --- | --- | --- | --- |
| Sidvisning | En sida visas, även efter intern navigation | Sidans rensade sökväg, språk | Vilket innehåll besöks? |
| CTA-klick | Klick på relevant knapp | Knappens funktion och placering | Vad väcker intresse? |
| Bokningsklick | Besökaren går vidare till Coursely | Kurs-ID om tillgängligt, placering | Intresse för bokning; inget köpbevis |
| Formulärstart | Första interaktion med öppet hus-formuläret | Formulärtyp | Hur många börjar? |
| Bekräftad anmälan | Servern har bekräftat att anmälan sparats | Formulärtyp, event-ID | Faktisk anmälan |
| Bokningsstart | Verifierad signal från bokningsflödet | Produkt-/kurs-ID | Villkorad av Courselys stöd |
| Genomförd bokning/köp | Verifierad bekräftelse från bokningssystemet | Händelse-ID för deduplicering, värde och valuta om relevant | Faktiskt affärsresultat |
| Bekräftad nyhetsbrevsregistrering | Registreringen har sparats | Formulärets placering | Separat från kursanmälan |

- [ ] Dokumentera exakt utlösning, parametrar, samtyckeskrav och mottagare per händelse.
- [ ] Välj nyckelhändelser: i första hand bekräftad anmälan och verifierad bokning.
- [ ] Kontrollera befintlig automatisk mätning innan nya events införs.
- [ ] Bestäm en konsekvent UTM-standard för kanal, medium och kampanj.
- [ ] Skapa exempel för Instagramprofil, organiska inlägg, annonser och nyhetsbrev.
- [ ] Använd inte UTM-parametrar på interna länkar och lägg aldrig personuppgifter i dem.
- [ ] Dokumentera vilka begränsningar som gäller för mätningen.

**Klart när:** varje planerad händelse svarar på en konkret verksamhetsfråga och har en entydig definition.

## Etapp 4 – Verifiera bokningskopplingen till Coursely

- [ ] Undersök stöd för GA4, GTM, cross-domain-mätning, bekräftelsesida, API och webhooks.
- [ ] Kontrollera om widgeten använder iframe och vilka signaler integrationen faktiskt erbjuder.
- [ ] Bestäm hur samtycke hanteras genom hela bokningsflödet.
- [ ] Kontrollera hur kampanjinformation kan föras vidare utan identifierande personuppgifter.
- [ ] Bestäm hur bokningar dedupliceras och hur avbokningar/återbetalningar påverkar rapporteringen.
- [ ] Om integration saknas: rapportera bokningsklick och faktiska bokningar som separata mått. Påstå inte att de kan kopplas på individnivå.

En besökare på en bekräftelsesida är inte i sig tillräckligt bevis för en genomförd betalning. Omladdning och direktbesök får inte skapa extra köp.

**Klart när:** det är klarlagt vilka bokningssteg som kan mätas och hur tillförlitligt resultatet är.

## Etapp 5 – Genomför och kvalitetssäkra mätningen

Påbörjas efter beslut om etapp 1–4. Planfilen innebär inte att taggar har publicerats eller konton ändrats.

- [ ] Genomför beslutade ändringar i en kontrollerad testmiljö.
- [ ] Verifiera händelser med GTM Preview/Tag Assistant, GA4 DebugView och webbläsarens nätverksanrop.
- [ ] Testa nya och återkommande besök, alla samtyckesval, återkallande och språkbyte.
- [ ] Testa mobil och dator samt intern navigation utan full omladdning.
- [ ] Kontrollera att inga personuppgifter läcker genom URL:er eller parametrar.
- [ ] Kontrollera att felaktigt formulär, misslyckad sändning och omladdning inte räknas som nya framgångar.
- [ ] Verifiera källor med märkta testlänkar och kontrollera att bokningsleverantören inte felaktigt blir ny trafikkälla.
- [ ] Jämför rapporterade anmälningar/bokningar mot systemens faktiska resultat och förklara förväntade avvikelser.
- [ ] Dokumentera publicerad version, datum och återställningsväg.

**Klart när:** mätningen har verifierats i verkliga flöden och inga kända dubbleringar eller otillåtna uppgifter återstår.

## Etapp 6 – Bygg skolans översikt

Börja med en enkel rapport i GA4 eller Looker Studio. Välj egen backend först när ett konkret behov kräver det, exempelvis kombination av bokningsdata, annonskostnader och särskilda behörigheter.

Första översikten ska innehålla:

1. Trafik och utveckling över tid.
2. Kanal och kampanj som besökarna kommer från.
3. Landningssidor och mest besökta sidor.
4. Engagemang och vägar till anmälan/bokning.
5. Bekräftade anmälningar och verifierade bokningar, tydligt skilda från klick.
6. Konverteringsgrad med definierad nämnare och omfattning.
7. Kampanjkostnad per bokning när kostnader och bokningskoppling finns.
8. Aktualitet, datakälla och kända mätbegränsningar.

- [ ] Bestäm rapportens mottagare och behörigheter.
- [ ] Välj rapportverktyg utifrån verifierade behov och kostnad.
- [ ] Om egen backend behövs: håll autentisering och Google-åtkomst på servern och visa i första hand aggregerade data.
- [ ] Bedöm om GA4 Data API räcker eller om BigQuery behövs för mer detaljerad analys.
- [ ] Bestäm separat lagringstid och raderingsrutiner för exporterade data.
- [ ] Skilj realtidsindikatorer från färdigbehandlade resultat. Uppgifterna omfattar inte säkert alla besökare.

**Klart när:** skolan kan se vilka insatser som ger resultat och förstå vad siffrorna faktiskt representerar.

## Etapp 7 – Använd resultatet löpande

- [ ] Granska trafik, anmälningar och bokningar varje vecka.
- [ ] Utvärdera kampanjkostnader och resultat varje månad.
- [ ] Prioritera en konkret förbättring åt gången och dokumentera hypotesen.
- [ ] Ta hänsyn till kursstarter, säsong, annonsbudget och små datamängder innan slutsatser dras.
- [ ] Kontrollera mätning och samtycke efter ändringar i hemsidan, GTM eller Coursely.
- [ ] Se över behörigheter, lagring och integritetsinformation regelbundet.

Detta är en arbetsrutin; ingen automatisk rapportering eller schemalagd uppgift har skapats.

## Beslut och öppna frågor

| Fråga | Status |
| --- | --- |
| Vilken GA4-egendom och GTM-container är rätt? | Observerat: egendom 512273645, G-50ZS3FYVBM och GTM-5MHP987L. Lokal kodjämförelse återstår. |
| Vad skickas före och efter samtycke? | Analytics-anrop och cookies kontrollerade enligt testmatris i etapp 1. Fullständig datagranskning återstår. |
| Grundläggande eller avancerat Consent Mode? | Nuläge: observerat avancerat beteende. Beslutad målbild: inga Analytics-anrop före statistikgodkännande, stopp och cookie-rensning vid återkallande. Ej implementerat. |
| Vilka annonseringsplattformar används? | Google Ads länkat, annonsanpassning på. Facebook/Instagram paid förekommer i rapporter; aktuell annonsering ej verifierad. |
| Kan Coursely bekräfta bokningar och kampanjkoppling? | Behöver undersökas |
| Vilka lagringstider gäller? | GA4: 2 månader för båda datatyperna, återställning av, sparat och bildbekräftat 2026-12-05. Gränssnittet anger 24 timmar till ikraftträdande. Andra system och cookies behöver separata regler. |
| Behövs egen backend direkt? | Föreslaget: börja med verifierad mätning och enkel rapport |
| Ska bokningsintäkter ingå? | Beslutas när datakälla och koppling är klarlagda |

## Källor

Kontrollerade vid planeringen 2026-11-28. Krav och produktfunktioner ska kontrolleras på nytt vid genomförandet.

- [PTS: Kakor (cookies)](https://pts.se/internet-och-telefoni/kakor-cookies)
- [IMY: Grundläggande principer enligt GDPR](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/grundlaggande-principer)
- [Google: Grundläggande och avancerat Consent Mode](https://support.google.com/tagmanager/answer/14009635?hl=en)
- [Google: Skydd av data i Analytics](https://support.google.com/analytics/answer/6004245?hl=en-en)
- [Google: Engagemangstid](https://support.google.com/analytics/answer/11109416?hl=en-EN)
- [Google: BigQuery Export](https://support.google.com/analytics/answer/9358801)

## Arbetslogg

| Datum | Utfört | Nästa steg |
| --- | --- | --- |
| 2026-11-28 | Skapat plan med etapper, kontrollpunkter och öppna frågor. | Etapp 1: granska befintlig GA4, GTM och samtycke. |
| 2026-11-28 | Bockat av och strukit över sex genomförda huvudkontroller i etapp 1. Dokumenterat skärmbilder, användarutförda tester, brister och avgränsningar. | Slutför kvarvarande kodjämförelse, inventering och prioritering. Ingen kod eller Google-konfiguration ändrad. |
| 2026-11-28 | Slutfört lokal jämförelse av GTM/GA4-kopplingar och samtyckeskod mot produktionstester. Befintligt bootstrap-test passerade. Endast planfilen uppdaterad. | Slutför variabel-/mottagarinventering, kontroll av dubbelladdning och GA4:s event-/nyckelhändelselista. |
| 2026-11-28 | Inventerat lokala datalagerfält, externa laddare och servermottagare. Dokumenterat möjlig extra laddning av Coursely-script vid sidbyte; ingen dubbel GA4-mätning fastställd. | Kontrollera GTM:s variabellista och definitioner, därefter återstående tagginställningar och externa nätverksanrop. Punkten förblir öppen. |

# Källregister

Externt material som sajten vilar på — förbundets logotyp, den grafiska profilen, allt
annat vi hämtar utifrån. Registret svarar på tre frågor: *var kom det ifrån*, *när hämtade
vi det*, och *är det fortfarande samma fil*.

Utan registret blir en hämtad fil på några månader omöjlig att skilja från något någon
ritat själv. Med det går varje härlett värde att spåra tillbaka till sin källa.

---

## Regler

- Varje källa har adress, hämtdatum, kontrollsumma (SHA-256) och en rad om vad vi härlett
  ur den. <!-- 09-§1.1 -->
- Små filer som är den direkta källan till något vi levererar läggs in här. Stora filer
  ligger kvar hos utgivaren — gränsen går vid ungefär 1 MB, av samma skäl som original inte
  bor i repot (ADR 0008). Kontrollsumman gör den utelämnade filen igenkännbar vid ny
  hämtning. <!-- 09-§1.2 -->
- Kontrollsummor räknas med `sha256sum`. <!-- 09-§1.3 -->
- Registret säger inget om upphovsrätt. Vem som äger vad står i `README.md` under
  *Licens*. <!-- 09-§1.4 -->
- Härleder vi en fil ur en källa bär registret en kontrollsumma för det härledda
  innehållet, så att ett test kan slå fast att det är oförändrat. <!-- 09-§1.5 -->
- AI-genererade filer anger generator, datum och det versionshanterade promptunderlaget
  i stället för en extern adress och en källfils kontrollsumma. De färdiga filerna är
  själva primärmaterialet. <!-- 09-§1.6 -->

---

## Källor

### AI-genererade fotografier för QA

| | |
| --- | --- |
| Generator | OpenAI ImageGen |
| Genererade | 2026-09-07 |
| Promptunderlag | `npm run qa:prompts`, härlett ur `source/data-qa/` |
| I repot | `source/images-qa/*.webp` |

Bilderna föreställer påhittade djur, innehåller inga personer och används bara av
QA-datasetet. Importkommandot lägger in märkningen "AI-bild · QA", skalar, kodar om
och tar bort metadata enligt ADR 0017. Bildposterna anger samma ursprung med
`credit: AI-genererad med OpenAI ImageGen`.

### Vägmärken i kartans symboler

| | |
| --- | --- |
| Utgivare | Vägmärkesförordningen (2007:90); filerna via Wikimedia Commons |
| Adress | `https://commons.wikimedia.org/wiki/Special:FilePath/Sweden_road_sign_<märke>.svg` |
| Hämtad | 2026-09-07 |
| I repot | `docs/09-kallor/vagmarke-h5.svg`, `-h8.svg`, `-h28.svg` (5–7 KB styck) |

Märkenas utformning är fastställd i författning och är därmed ett officiellt verk enligt
9 § upphovsrättslagen. Commons-filerna bär mallen `PD-Transportstyrelsen`.

Tre av kartans åtta symboler (`02-§5.38`) **är** märkets egen figur, lyft ur filen och
omfärgad. Filerna ligger därför i repot enligt `09-§1.2`:

| Sort | Märke | Figur | SHA-256 för filen |
| --- | --- | --- | --- |
| `mat` | H5 servering | kopp på fat | `0007fb574027d63e4b99952966c6b75af8df41d71abea4808d6b838772abaca8` |
| `boende` | H8 vandrarhem | hus med gran | `4344e2cb74ded9ab26da2a14f276dabb050e5bebbc6f229086daeeabaa621405` |
| `husbil` | H28 husbilsplats | alkovhusbil | `638e49394699397b27a6869ea1a8161e33819f1847fc29a11481ede766298615` |

Ur varje fil är den svarta figurens `d`-attribut hämtat och lagt i
`source/ts/build/symbols.ts`, med en `transform` som passar in märkets egna koordinater i
en ruta om 24 × 24. Banorna är i övrigt oförändrade, och fyllningen är `currentColor` så
att CSS bestämmer färgen. SHA-256 över det härledda `d`-attributet (`09-§1.5`):

```text
1be51ade43754e1f9f8a20b3d5000e08977bb1d3173865c198b1f5d71ce5eefd  mat (H5)
a4f89b77f5972b9a45640127170394e42223d4f197c9c8ab87bb5c05af5be373  boende (H8)
66a5e69a2e6dc57f681b7fb8a7cd6fd7bda56fa5a0565c79a06bbff983f30c05  husbil (H28)
```

`tests/build/symbols.test.ts` slår fast summorna, så en ändrad bana fäller testet i stället
för att smyga sig igenom.

De fem övriga symbolerna har ingen figur att hämta och är ritade för sajten:

- `parkering` följer E19, men märkets P är urskuret ur den blå plattan och finns inte som
  en figur i filen. Bokstaven är ritad.
- `toalett` har ett vägmärke — H14 — men följer det inte. H14 ritar ett utedass med hjärta
  på dörren, och gårdens toaletter är inget utedass. En markör ska säga vad platsen är,
  inte påstå vilken sorts hus den ligger i, så symbolen är de två figurerna från skylten
  på dörren.
- `djurplats`, `grill` och `lek` har inget vägmärke alls. Djurplatsen är gårdens egen, och
  grillen och gungorna följer motivet på vanlig svensk friluftsskyltning.

### 4H-logotypen

| | |
| --- | --- |
| Utgivare | Riksförbundet Sveriges 4H |
| Adress | `https://www.4h.se/wp-content/uploads/2015/05/4H-logga.pdf` |
| Hämtad | 2026-09-07 |
| SHA-256 | `a54bb2f7b6068a68dcfebe9e84ce9fe93fd558879f0d6eee8bf9aceca5c7ee68` |
| I repot | `docs/09-kallor/4h-logga.pdf` (783 KB) |

Illustrator-PDF från 2015, en sida, 152,651 × 105,775 pt. Innehåller inga bilder och inga
typsnitt — enbart vektorbanor. Det är den enda vektorversion av logotypen förbundet
publicerar; temat på `4h.se` levererar bara PNG.

`source/assets/img/4h-logo.svg` och `4h-logo-white.svg` är härledda ur den med:

```bash
pdftocairo -svg 4h-logga.pdf 4h-logo-raw.svg
```

Banorna är därefter oförändrade. Det som sätts för hand är fyllningsfärgen, och i den vita
varianten en mask som slår hål på klöverns fyra `H`.

Konstverkets kontrollsumma — SHA-256 över de sorterade unika `d`-attributen i vardera fil —
är:

```text
ab6045f459251f78ecd9547ec4faaf2f47a6ca5a3f3edc54a597db1902e8e19d
```

Båda SVG-filerna ska ge exakt den summan. `tests/design/logo.test.ts` slår fast det, så en
ändring av logotypens form fäller testet i stället för att smyga sig igenom.

PDF:ens egna färger är CMYK. Konverteringen ger ungefär `#00613b`, och förbundets
rasterfiler ligger på `#00633a`. Ingen av dem används: profilen anger `#00693f` och säger
att HEX-värdet gäller.

### Grafisk profil för Sveriges 4H

| | |
| --- | --- |
| Utgivare | Riksförbundet Sveriges 4H, kommunikationsgruppen |
| Adress | `https://www.4h.se/wp-content/uploads/2026/07/Grafisk-Profil-Sveriges-4H.pdf` |
| Antagen | 2023 |
| Hämtad | 2026-09-07 |
| SHA-256 | `8a2827af25753eaebc4472800b6b7eb3bf7f7281651cc5e4c5c290ab6e573187` |
| I repot | Nej — 45 MB, se `09-§1.2` |

44 sidor. Det vi härleder ur den:

| Sida | Vad | Var det används |
| --- | --- | --- |
| 9 | Logotypens färg `#00693f`, RGB 0/105/63, PMS 7727 C | `05-§2.19` |
| 10 | Logotypen får bara vara mörkgrön, svart eller vit; inget läggs ovanpå den; den vrids eller ändras inte | `02-§10.37` |
| 10 | Gården får använda logotypen; en medlem får inte skapa en egen | ADR 0016 |
| 11 | Frizon: en hel kvadrat till höger och under, en halv upptill och till vänster | `05-§6.38` |
| 12 | Namnlås för profilbilder tas fram av kommunikationsgruppen på begäran | ADR 0016 |
| 19 | Paletten på nio färger | `docs/05-design/index.md` §2 |

Paletten på sidan 19, ordagrant:

| Grön | Gul | Rosa |
| --- | --- | --- |
| `#00693f` primär | `#f1a41e` | `#641537` |
| `#008b44` | `#f6ba52` | `#bc5466` |
| `#82c381` | `#f9c96c` | `#ee8b8b` |

### 4H-temats stilmall

| | |
| --- | --- |
| Utgivare | Riksförbundet Sveriges 4H |
| Adress | `https://www.4h.se/wp-content/themes/rs4Htheme_v2/css/bst.css` |
| Hämtad | 2026-09-06 |
| I repot | Nej |

Källan till färgerna i ADR 0007, hämtad innan den grafiska profilen var känd. Den är
**inte** längre en giltig källa för färg: där temat och profilen säger emot varandra gäller
profilen (ADR 0016). Posten står kvar för att förklara var `#15623e`, `#e7fdf3` och
`#00863f` kommer ifrån.

### OpenStreetMap över Stättared

| | |
| --- | --- |
| Utgivare | OpenStreetMap-bidragsgivarna |
| Adress | `https://api.openstreetmap.org/api/0.6/map?bbox=12.3355,57.3355,12.3455,57.3405` |
| Hämtad | 2026-09-07 |
| Licens | ODbL 1.0 |
| SHA-256 | `8ff12d33f735452978bc99b9558c4ce695026035b0e206e8f524c87d2c6d848a` |
| I repot | `docs/09-kallor/stattared-osm.xml` (84 KB) |

Adressen är en levande fråga: samma adress ger ett annat svar i morgon, eftersom OSM
ändras hela tiden. Därför ligger just det uttag arbetet vilar på i repot, med sin
kontrollsumma — annars vore källan omöjlig att kontrollera i efterhand.

Uttaget innehåller Stättaredsvägen, gårdsplanen, fyra byggnader, tre parkeringar och
betesmarken sydost om vägen. Det användes för att kontrollera att gårdens koordinater
ligger rätt, och är underlaget när den ritade bakgrunden (`02-§5.30`) en gång ritas.

`source/map/background.svg` är ritad ur det här uttaget, med två tillägg som gården själv
märkt ut på ritningen och som inte finns i OSM: den nya toalettbyggnaden och de tre
staketen som delar betesmarken i 1:an, 2:an, 3:an och 4:an. De är gårdens egna uppgifter,
avlästa ur ritningen, och håller på någon meter — inte uppmätta.

Att indelningen stämmer går att pröva: de fyra numrerade hagarnas koordinater, som lästes
ur ett ortofoto innan staketen fanns, hamnar i var sitt fält och i ordning från nordost
till sydväst. Två oberoende avläsningar som pekar åt samma håll.

De koordinaterna räckte för att hamna i rätt band, men inte för att hamna mitt i det — de
låg 29 till 78 meter från bandens tyngdpunkter, och mest fel i den största hagen. Sedan
`04-§5.8` säger att koordinaten är ytans mitt är de fyra ersatta med bandens tyngdpunkter,
uträknade genom att klippa betesmarkens form med de tre staketlinjerna i `background.svg`
och ta tyngdpunkten av varje del. Banden blev 1,7 till 2,7 hektar, vilket är rimliga
hagstorlekar. Härledningen ärver staketens osäkerhet: de är gårdens egna markeringar,
avlästa ur ritningen och inte uppmätta på marken. Platsfilerna säger det i en kommentar,
så att den som en dag mäter på plats vet att siffrorna får ersättas utan att något går
förlorat.

De elva platser som saknade koordinater — Bräckebur, Dalen, Dammen, Ekbacken, gethuset,
Lilla och Stora grishagen, Lygnslätt 1 och 2, Tåmossen och Trekanten — ligger till största
delen utanför ritningens kanter, och OSM-uttaget täcker dem inte. Gården pekade i stället
ut dem på ritningen 2026-09-08, en punkt per plats vid den kant platsen ligger åt, och
Bräckebur och Tåmossen längs vandringsleden öster om 1:an. Punkterna är omräknade till
`lat`/`lon` med kanterna i `background.yaml` och skrivna som ungefärliga lägen enligt
`04-§5.9`. Det är gårdens egen anvisning på en ritning, inte en mätning: de säger åt vilket
håll platsen ligger, inte var den ligger. Platsfilerna säger det i en kommentar, och en
inmätt koordinat ersätter den ungefärliga så snart gården har en.

Resten följer OSM:s taggar. Formerna följer taggarna:
`landuse=meadow` och `grass` blir betesmark, `landuse=farmyard` gårdsplanen,
`amenity=parking` parkeringarna, `barrier=wall` en streckad gräns, `highway=unclassified`
och `service` vägarna, `highway=path` stigarna, och `building` husen. Inget är påhittat:
ritningen visar det OSM känner till, ingenting annat. Hagarnas inre gränser saknas därför
än så länge, och gårdens nya toalettbyggnad likaså — den finns inte i OSM.

En ritning härledd ur OSM är ett *produced work* i ODbL:s mening: den ska bära
"© OpenStreetMap contributors", men gör inte resten av repot till ODbL. Google Maps och
Google Earth är **inte** användbara här — deras villkor förbjuder uttryckligen att rita
av satellitbilden.

### Hagarnas namn — gårdens egen skylt

Den här källan har varken adress eller kontrollsumma, och det är avsiktligt: den är
ingen hämtad fil utan en skylt på gården, fotograferad 2026-09-07. Reglerna ovan
(`09-§1.1`) är skrivna för filer vi laddat ner. Posten står här ändå, eftersom frågan
*var kom det ifrån* är precis lika viktig för hagarnas namn som för en logotyp.

Namnen i `source/data/locations/` är skyltens: Tåmossen, Bräckebur, Dammen, Lilla och
Stora grishagen, Ekbacken, Trekanten, 1:an–4:an, A–D, Dalen, Lygnslätt 1 och 2, gethuset
och kanin- och hönshuset. Gården har godkänt att uppgifterna används.

Skylten är också enda kända källan till vilken hage som är vilken. Gården har två skyltar
med **olika** bokstavssystem — pappersskylten märker A–D, den målade tavlan märker
platserna A–Q och husen 1–5 — och de går inte att lägga ihop. Sajten följer
pappersskylten.

Pappersskyltens A–D är fyra mindre hagar bakom stallet och hönshuset, enligt gården
2026-09-08. Den här texten sa tidigare att A–D var *husen*, vilket var en felläsning av
skylten. Hagarnas lägen är utpekade av gården på ritningen på samma sätt som de elva
ovan, och är riktmärken snarare än mätningar.

### Gårdens sida Våra djur med faktasidor

| | |
| --- | --- |
| Utgivare | Stättareds 4H-gård, på `4h.se` |
| Adress | `https://www.4h.se/stattared/varadjur/` |
| Undersidor | De sex faktasidorna den länkar till: `far-2/`, `get/`, `ko/`, `hast/`, `gris-2/` och `kanin-2/` under `https://www.4h.se/stattared/` |
| Hämtad | 2026-12-20 |
| I repot | Sidornas text i `docs/09-kallor/4h-varadjur/<sida>.txt` (44 KB) |

Sidorna är levande, som OSM-uttaget ovan, så den text arbetet vilar på ligger i repot. Varje
`.txt` är sidans huvudinnehåll med taggarna borttagna och bildadresserna kvar som
`[IMG …]`. SHA-256 för sidornas HTML vid hämtningen:

```text
0bc6c897a179e73c40debd249fbe4c2c24502b719ce2eb2e296c7092e9e0db26  varadjur
8b50227be6c12fa83d4e83a63c80aafffe8ddcf2c3a78c0f8d62da0a17590a59  far-2
9622532143dd52e5152f1a7dec00221f407f79803bd9d8da8b41d60997d05669  get
2dac84657609d00cfe50755f8ca92e7ef7cb2632cc7deb9814fedb259e7d9d08  ko
cdebfb68f50abb3e5d29f9480d572bbbbe2091d8f9692496b84447086bf339b2  hast
7cb1eba259ba0b32415ccd81cc5bc2bcbbfbe210cd85f327b869ba3d0997dae1  gris-2
154335aab9fd22dee4d1407771b038aa9efcb77a598072c5a14d5afb80e85613  kanin-2
```

Det vi härleder ur dem:

- `source/data/species.yaml` och `breeds.yaml`: de sex arterna och nio raserna sidan
  Våra djur visar.
- `source/data/animals/`: de 52 namngivna djuren under rubrikerna "Våra …" på
  faktasidorna, med namn, ras och födelseår som sidan anger dem. Sidan anger inte kön,
  så alla har `sex: unknown` tills gården fyller i det.
- `source/images/` och `source/data/images/`: de 31 djurfoton sidorna visar, i den
  ursprungliga storleken från sidans uppladdningar och med `npm run image`. Upphov är
  Stättareds 4H-gård, enligt gården. Djur med platshållare på sidan har inget foto.
- `source/content/arter/<art>.md`: rasbeskrivningarna, sammanfattade med egna ord. Vikt
  och mankhöjd är sidans siffror.

Faktasidan för får har också en avdelning om gutefår, men utan djur och utan att rasen
nämns på sidan Våra djur. Gutefåret är därför inte infört.

# Miljöer

Var sajten körs, vilket dataset varje miljö läser, och vad som skiljer dem åt.

---

## 1. Miljöerna

| Miljö | Adress | Dataset | Bas-sökväg | Deployas | Version i sidfoten |
| --- | --- | --- | --- | --- | --- |
| Lokalt | `http://localhost:8080` | valfritt via `DATA_DIR`, `source/data/` som standard | `/` | `npm start` | `1.0.4 – lokal 2026-09-06 18:40` |
| QA | GitHub Pages, under `/qa/` | `source/data-qa/` | `/stattared4h/qa/` | automatiskt när *Quality* är grön efter merge till `main` | `1.0.4 – QA PR212`; `1.0.4` direkt efter en produktionsdeploy |
| Produktion | GitHub Pages, i roten | `source/data/` | `/stattared4h/` | för hand, med godkännande; innehåll direkt | `1.0.4` |
| QA och produktion på webbhotellet | `stattared4h.nu/qa/` och `stattared4h.nu` | som ovan | `/qa/` och `/` | i samma deploy som Pages, när `WEBHOTEL_HOST` är satt (`06-§6`) | som ovan |

QA och produktion byggs ur **samma kod** och skiljer sig bara på vilket dataset de läser
och var de hamnar. Det är hela poängen: en avvikelse mellan miljöerna kan bara bero på
datat, aldrig på att koden är en annan. <!-- 06-§1.1 -->

Båda ligger i samma Pages-utgåva, så det behövs ingen andra värd och ingen andra
deploy. <!-- 06-§1.2 -->

QA har en egen service worker med scope `/stattared4h/qa/` och ett eget manifest-`id`
(`02-§7.9`), så att den som öppnat QA inte får påhittade djur i produktionens
cache. <!-- 06-§1.4 -->

QA följer `main`: varje merge deployar QA med produktionens version och tillägget
" – QA PR<n>". Produktionen byter kod bara vid en produktionsdeploy, som startas för
hand och godkänns, och får då nästa patchnummer och en tagg. Innehåll i `source/data/`
och `source/content/` når produktionen direkt vid merge, byggt med produktionens kod
(`02-§10.24`, `02-§10.33`–`10.35`). Stegen står i [`08-SLAPP.md`](08-SLAPP.md). <!-- 06-§1.5 -->

Varje sida i QA-bygget bär `<meta name="robots" content="noindex">`, så att påhittade
djur aldrig hamnar i en sökmotor. En `robots.txt` duger inte till det: på en projektsajt
under GitHub Pages läser sökmotorer bara värdens rot, `stattared4h.github.io/robots.txt`,
som repot inte äger. <!-- 06-§1.3 -->

---

## 2. Datasetet väljs med `DATA_DIR`

Bygget läser miljövariabeln `DATA_DIR`, med `source/data` som standard. <!-- 06-§2.1 -->

```bash
npm start                              # bygger och serverar på localhost:8080
DATA_DIR=source/data npm run build     # produktion
DATA_DIR=source/data-qa npm run build  # QA
```

`DATA_DIR` avgör också om bygget är ett QA-bygge — varje sida får `noindex` när
katalogen slutar på `data-qa` (`06-§1.3`). Ett tomt dataset bygger: startsidans nav står kvar,
djurinfosidan säger att djuren inte är inlagda ännu, och kartsidan visar ingen karta.

Bildkatalogen följer datasetet (`04-§9.4`): `source/data-qa` läser bilder från
`source/images-qa/`. AI-genererade QA-bilder versionshanteras där; `npm run qa:images`
fyller bara bildposter vars fil saknas med lokala platshållare (`02-§8.4`,
`02-§8.25`).

**Testerna körs alltid mot `source/data-qa/`, aldrig mot gårdens riktiga data.** Ett test
får aldrig kunna börja fallera för att gården sålt en get. <!-- 06-§2.2 -->

Datasetet i [`source/data-qa/`](../source/data-qa/README.md) är påhittat och valt för att
pröva kontraktets gränsfall — 100 individer, räknade hönsbestånd, samma djurslag på
flera platser, flera djurslag i samma hage, en tom hage och delade djurfoton. Alla
hundra individuella QA-djur har minst ett foto, medan en aktiv plats utan foto bevarar
reservläget för saknade platsbilder. Dess README
listar vad posterna finns för. <!-- 06-§2.3 -->

Ändras datakontraktet ändras QA-datat i samma commit. Annars slutar testerna bevaka det de
påstår sig bevaka. <!-- 06-§2.4 -->

---

## 3. Bas-sökvägen

Det som skiljer miljöerna åt i adressen hanteras av `BASE_PATH`, med `/` som
standard. <!-- 06-§3.1 -->

```bash
BASE_PATH=/stattared4h/ npm run build
```

Varje intern länk, varje resursreferens, service workerns scope och manifestets
`start_url` byggs genom bas-sökvägens hjälpfunktion. Ingen absolut sökväg skrivs för hand,
och ett test bevakar regeln. Bakgrunden står i
[ADR 0005](adr/0005-konfigurerbar-bassokvag.md). <!-- 06-§3.2 -->

QA-bygget ärver samma mekanism med `/stattared4h/qa/`, vilket också är det löpande beviset
för att bas-sökvägen fungerar — går QA att öppna, går flytten till ett webbhotell att
göra. <!-- 06-§3.3 -->

I CI sätts den inte för hand: `actions/configure-pages` räknar fram `base_path`, och
deploy-arbetsflödet skickar vidare den. Byter repot namn eller får en egen domän följer
sajten med utan att någon ändrar en rad. <!-- 06-§3.4 -->

Bygget vägrar dessutom rendera en sida vars mall innehåller en handskriven absolut
sökväg. Regeln kan alltså inte urholkas av förbiseende. <!-- 06-§3.5 -->

---

## 4. Att flytta till ett webbhotell

Flytten är avsiktligt liten: <!-- 06-§4.1 -->

1. Sätt `BASE_PATH` till `/`, eller till underkatalogen sajten ska ligga i.
2. Byt deploy-steget i CI mot en överföring av `public/` till webbhotellet.
3. Se till att webbhotellet skickar rätt cache-huvuden: långa tider för filer med
   innehållshash i namnet, ingen cachning för `sw.js` och `manifest.webmanifest`.

Punkt 3 glöms oftast. En cachad service worker låser besökarna vid en gammal version av
sajten. <!-- 06-§4.2 -->

Ingen kod behöver ändras.

---

## 5. Hemligheter

Sajten har inga hemligheter i fas 1. Ingen API-nyckel, ingen databasuppgift, ingen
tredjepartstjänst. Deploy till GitHub Pages sker med den token GitHub Actions redan
har. <!-- 06-§5.1 -->

Fas 2 inför ett skriv-API med en GitHub-token
([ADR 0013](adr/0013-faser-admin-nu-skriv-api-sedan.md)). Den bor hos API:et, aldrig i
bygget — bygget är publikt läsbart för besökaren. <!-- 06-§5.2 -->

---

## 6. Webbhotellet

Sajten flyttar från GitHub Pages till ett svenskt webbhotell hos Inleed, på adressen
`stattared4h.nu`. Webbhotellet sponsras av Digital Async Transparency. Skälen står i
[ADR 0027](adr/0027-driften-pa-webbhotellet.md). <!-- 06-§6.1 -->

Under övergången deployas båda: varje deploy bygger Pages-utgåvan som förut och skickar
dessutom samma två byggen till webbhotellet, med bas-sökvägen `/` och `/qa/`
(`02-§9.13`). Pages stängs av i en egen ändring när webbhotellet visat sig
bära. <!-- 06-§6.2 -->

### Vad som ställs in en gång

På webbhotellet, i DirectAdmin: <!-- 06-§6.3 -->

1. Lägg till domänen. Sajten hamnar i `domains/stattared4h.nu/public_html/`.
2. Slå på Let's Encrypt för domänen.
3. Slå på SSH för kontot.
4. Skapa ett nyckelpar för deployen, utan lösenfras, och lägg den publika nyckeln i
   `~/.ssh/authorized_keys` med en begränsning till sajtens katalog:

   ```text
   command="$HOME/bin/rrsync domains/stattared4h.nu/public_html",restrict ssh-ed25519 AAAA… deploy
   ```

   `rrsync` följer med `rsync` och kopieras till `~/bin/` om servern inte har den i
   sökvägen. Utan begränsningen kommer nyckeln åt hela kontot, även andra sajter på
   samma webbhotell.

I repots inställningar på GitHub, under *Secrets and variables → Actions*: <!-- 06-§6.4 -->

| Namn | Sort | Innehåll |
| --- | --- | --- |
| `WEBHOTEL_HOST` | variabel | Serverns värdnamn. Är den tom deployas bara Pages. |
| `WEBHOTEL_USER` | variabel | Användarnamnet för SSH. |
| `WEBHOTEL_PORT` | variabel | SSH-porten, om den inte är 22. |
| `WEBHOTEL_KNOWN_HOSTS` | variabel | Serverns värdnyckel, raden som `ssh-keyscan` skriver (med `-p` om porten inte är 22). |
| `WEBHOTEL_SSH_KEY` | hemlighet | Deploy-nyckelns privata del. |

Värdnamn och användarnamn står i variabler och inte i repot, eftersom repot är publikt
(`07-SAKERHET.md`). Värdnyckeln är inte hemlig, men den kontrolleras mot det
`ssh-keyscan` visar från en egen dator innan den läggs in: det är den som hindrar att
deployen skickar sajten till någon annan. <!-- 06-§6.5 -->

### Uppladdnings-API:t

Skriv-API:t i fas 2 (#8, #39) körs som en Node-app på samma webbhotell, under en egen
underdomän, så att dess regler aldrig hamnar i sajtens `.htaccess` och skrivs över av
deployen. <!-- 06-§6.6 -->

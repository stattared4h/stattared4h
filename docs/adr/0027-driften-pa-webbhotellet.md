# 0027 — Driften flyttar till ett svenskt webbhotell, med rsync över SSH

**Status:** Antagen, 2026-11-29

## Sammanhang

Sajten ligger på GitHub Pages under `stattared4h.github.io/stattared4h/`. Det har burit
fas 1, men tre saker talar för att flytta:

- Fas 2:s skriv-API ([ADR 0013](0013-faser-admin-nu-skriv-api-sedan.md)) behöver ett
  driftställe, och det är enklast om sajten och API:t delar värd.
- Svensk drift är en princip i projektet, inte en bekvämlighet: värdet ligger i att
  stödja svenska företag och i GDPR, inte i besökarens upplevelse.
- En egen adress är kortare på QR-skyltarna och slipper GitHubs namn.

Projektets ägare har redan ett webbhotell hos Inleed, där Digital Async Transparencys sida ligger,
och sponsrar föreningen med det. Paketet har SSH, Node.js och Let's Encrypt. Domänen
`stattared4h.nu` är köpt där.

## Beslut

**Sajten publiceras på webbhotellet hos Inleed, på `stattared4h.nu`.** Produktionen
ligger i roten och QA under `/qa/`, som på Pages.

**Överföringen sker med `rsync` över SSH från GitHub Actions.** Bygget körs i CI som
förut; servern tar bara emot färdiga filer. Nyckeln är begränsad till sajtens katalog
med `rrsync`, och serverns värdnyckel är fastlåst.

**Under övergången deployas både Pages och webhotellet.** Benet till webbhotellet slås
på med en repovariabel och kan fallera utan att Pages påverkas.

## Övervägda alternativ

- **FTP, som Digital Async Transparencys egen sida** — avvisad: lösenordet går i klartext
  med vanlig FTP, kräver en tredjepartsaction med åtkomst till hemligheten, och ett
  lösenord kan inte begränsas till en katalog som en SSH-nyckel kan.
- **`git pull` på servern** — avvisad: repot innehåller inte den byggda sajten, så hela
  Eleventy-bygget och bildgenereringen skulle behöva köras på ett delat paket med 1 GB
  minne, och servern skulle behöva läsa repot.
- **Stanna på GitHub Pages och lägga API:t någon annanstans** — avvisad: två värdar för
  en liten sajt, och Pages är inte svensk drift.
- **Cloudflare framför webbhotellet** — avvisad: behövs inte för SSL, säljer inte
  svenska toppdomäner och lägger ett amerikanskt bolag mellan besökaren och sajten.

## Konsekvenser

- Cache-reglerna blir vårt ansvar. Bygget skriver en `.htaccess` (`02-§9.15`) så att en
  cachad service worker aldrig låser besökarna vid en gammal version (`06-§4.2`).
- `robots.txt` hamnar i domänens rot och läses därmed av sökmotorer, vilket den inte
  gjorde på Pages (`06-§1.3`).
- Ett konto på webbhotellet bär flera sajter. Det är skälet att deploy-nyckeln låses
  till sajtens katalog.
- Driften sponsras av ett företag. Flytten till en annan värd är fortfarande liten
  (`06-§4`): byt målet i variablerna och peka om domänen.
- Pages stängs av i en egen ändring, med en omdirigering från den gamla adressen, när
  webbhotellet visat sig bära.

# Škola hrou

Česká vzdělávací PWA pro děti od 1. do 5. třídy. Dítě procvičuje češtinu, matematiku a prvouku v krátkých sedmiúlohových výpravách, získává hvězdičky a mince, odemyká doplňky pro postavičku a může si zahrát pexeso. Nejvíce obsahu je připraveno pro 2. a 3. třídu.

## Hotové funkce

- úvodní nastavení jména, třídy, postavičky, barvy, denního cíle a rodičovského PINu;
- 20 úloh z češtiny, 20 z matematiky a 15 z prvouky;
- okamžité vyhodnocení odpovědi s přátelským vysvětlením;
- souhrn výsledku se zvládnutými i doporučenými tématy, hvězdičky, mince, denní mise, série dní a šest odznaků;
- adaptivní výběr, který upřednostňuje dříve chybně zodpovězené úlohy;
- funkční obrázkové pexeso a přehled pěti dalších připravovaných logických her;
- obchod se šesti odměnami a možnost nasadit odemčený doplněk;
- rodičovská zóna chráněná čtyřmístným PINem;
- statistiky podle předmětů, sedmidenní aktivita, doporučená témata a rodičovská nastavení;
- pokračování v posledním procvičovaném předmětu a využití zvolené profilové barvy;
- lokální uložení profilu i výsledků v `localStorage`;
- instalovatelná PWA se základním offline režimem;
- responzivní a klávesnicí ovladatelné rozhraní bez reklam.

## Použité technologie

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Vitest
- localStorage a Service Worker

## Instalace a spuštění

Je potřeba Node.js 20 nebo novější a pnpm.

```bash
pnpm install
pnpm dev
```

Aplikace pak poběží na `http://localhost:3000`.

## Kontroly a produkční sestavení

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm start
```

## Struktura projektu

- `src/app` – vstupní stránka, metadata a globální vzhled;
- `src/components` – obrazovky a herní rozhraní;
- `src/data` – ukázkové úlohy a odměny;
- `src/lib` – vyhodnocování, odměny, série dní, adaptivní výběr a ukládání;
- `src/types` – datové typy aplikace;
- `public` – PWA manifest, ikony a Service Worker.

## Ukládání dat

Veškerá data se ukládají pouze v prohlížeči pod klíčem `skola-hrou-state-v1`. Aplikace nemá server, účet ani cloudovou databázi. Smazání dat prohlížeče nebo použití jiného zařízení proto postup nepřenese.

## Známá omezení první verze

- Obsah pro 1., 4. a 5. třídu zatím používá nejbližší dostupné úlohy pro 2. a 3. třídu.
- Rodičovský PIN chrání jen rozhraní aplikace; nejde o zabezpečení srovnatelné s uživatelským účtem.
- Data se nesynchronizují mezi zařízeními a nelze je obnovit po vymazání úložiště prohlížeče.
- Offline režim ukládá navštívené soubory průběžně a není náhradou plnohodnotného obchodu s aplikacemi.

## Možná budoucí rozšíření

- více dětských profilů a cloudová synchronizace;
- samostatný obsah pro všechny ročníky;
- další logické hry, odznaky a vybavení postavičky;
- vlastní úlohy zadané rodičem;
- hlasové zadávání, načtení učiva z fotografie a bezpečné AI generování úloh;
- nativní obal pro iOS a Android.

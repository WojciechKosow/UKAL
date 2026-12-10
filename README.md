# UKAL Remonty — strona + panel firmy + panel klienta

Next.js (App Router) + React + TypeScript. Wygląd i zachowanie 1:1 z wersją statyczną (v3).

## Uruchomienie

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

## Strony

| Ścieżka          | Co to jest                                  |
| ---------------- | ------------------------------------------- |
| `/`              | Strona główna                               |
| `/uslugi`        | Usługi                                      |
| `/realizacje`    | Galeria realizacji (z bazy)                 |
| `/jak-pracujemy` | Proces + FAQ                                |
| `/kontakt`       | Kontakt                                     |
| `/wycena`        | Konfigurator wyceny (5 kroków → zgłoszenie) |
| `/panel-klienta` | Panel klienta (demo: tel. 601 555 210)      |
| `/admin`         | Panel firmy (routing po `#hash`)            |

## Warianty kolorystyczne (demo)

Na dole każdej strony publicznej jest przełącznik **Wariant: Noc · Granat · Grafit · Jasny**.
Wybór zapisuje się w przeglądarce (`localStorage`, klucz `ukal_theme`) i obowiązuje na wszystkich podstronach.
Gotowy link dla klienta: dopisz `?theme=granat` (lub `grafit`, `jasny`, `noc`) do adresu, np. `/?theme=jasny`.

- style wariantów: `app/(site)/site.css` (sekcja `THEMES — data-theme on <html>`),
- lista wariantów: `lib/theme.ts`, przełącznik: `components/site/ThemeSwitch.tsx`.

Po wyborze docelowego wariantu wystarczy usunąć `<ThemeSwitch />` z `app/(site)/layout.tsx`
(i ewentualnie ustawić wybrany motyw na stałe).

Stare adresy `*.html` przekierowują na nowe (`next.config.ts`).

## Struktura

```
app/
  (site)/        strona publiczna — własny root layout + site.css
  admin/         panel firmy — własny root layout + admin.css
  panel-klienta/ panel klienta — własny root layout + panel.css
components/
  site/          header, footer, galeria, formularze, animacje
  wycena/        konfigurator wyceny
  admin/         widoki panelu firmy
  panel/         logowanie + panel klienta
lib/
  db.ts          dane (seed, migracje, zapis/odczyt, wycena)
  types.ts       typy danych (Lead, Project, GalleryItem, ...)
  admin.ts       logika panelu firmy (statusy, tworzenie budowy, ...)
  format.ts      formatowanie kwot/dat, pomocnicze
public/assets/img  zdjęcia
```

Każda z trzech części ma osobny root layout, więc style się nie mieszają
(przejście między nimi to pełne przeładowanie strony — tak jak w oryginale).

## Dane i przyszłe API

Na razie — jak w wersji statycznej — wszystko siedzi w `localStorage`
(`ukal_db_v1`) i jest współdzielone przez stronę, panel firmy i panel klienta.
Całość przechodzi przez `lib/db.ts`:

- `ukalLoad()` — odczyt bazy,
- `ukalSave(db)` — zapis,
- `ukalNotify(db, ...)` — powiadomienia (dziś: wpis w bazie; docelowo SMS/e-mail),
- `ukalEstimate(input)` — wycena orientacyjna.

To jest miejsce na podpięcie backendu: route handlery w `app/api/**/route.ts`
(działają od razu na Vercelu) + podmiana `ukalLoad`/`ukalSave` na wywołania API.
Typy w `lib/types.ts` mogą służyć jako kontrakt.

## Vercel

Import repozytorium → framework wykrywa się sam (Next.js), bez dodatkowej konfiguracji.
Warto ustawić docelową domenę i `metadataBase` w `lib/meta.ts` / layoutach dla poprawnych linków Open Graph.

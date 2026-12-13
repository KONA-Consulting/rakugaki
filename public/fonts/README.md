# Rakugaki canvas fonts

## Vietnamese handwriting overlay

`patrick-hand-vietnamese.woff2` — registered at runtime under `Excalifont` / `Virgil` so missing glyphs (ế, ố, …) render. See `vietnamese-handwriting.ts`.

## Extra Font picker faces (`*-latin-400.woff2`)

Self-hosted Google Fonts (OFL), registered via `extra-fonts.ts`:

| File | Family | Role |
| --- | --- | --- |
| `comfortaa-latin-400.woff2` | **Comfortaa** | Brand geometric (Futura stand-in) |
| `be-vietnam-pro-latin-400.woff2` | Be Vietnam Pro | VN-friendly body |
| `quicksand-latin-400.woff2` | Quicksand | Soft sans |
| `space-grotesk-latin-400.woff2` | Space Grotesk | Tech sans |
| `jetbrains-mono-latin-400.woff2` | JetBrains Mono | Code |
| `patrick-hand-latin-400.woff2` | Patrick Hand | Handwriting (named) |
| `fraunces-latin-400.woff2` | Fraunces | Display serif |
| `oswald-latin-400.woff2` | Oswald | Condensed display |

Plus Excalidraw stock: Excalifont, Nunito, Lilita One, Comic Shanns (≥12 in Available fonts).

**Permissions:** keep `*.woff2` mode `644`. The container runs as `node`; `0600` → HTTP 500 `EACCES`.

**URI rule:** `Fonts.register` must use **absolute** `https://…/fonts/….woff2` URLs. Relative `/fonts/…` is resolved against `EXCALIDRAW_ASSET_PATH` → 404 → canvas falls back to sans-serif.

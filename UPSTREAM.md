# Upstream and licence

**KONA Rakugaki** is a maintained fork of [Excaliself](https://github.com/maciekzygmunt/excaliself)
by [Maciej Zygmunt](https://github.com/maciekzygmunt), which itself builds on
[Excalidraw](https://github.com/excalidraw/excalidraw).

| Layer | Licence | Notes |
| --- | --- | --- |
| Excaliself (base app, MCP server, collaboration) | **MIT** | `LICENSE` in this repo — keep copyright notice |
| KONA Rakugaki changes (branding, locales, templates, comments, optional ERP mail) | **MIT** | Same licence; copyright KONA Consulting |
| Fonts shipped under `public/fonts/` | **OFL 1.1** where noted | See `assets/fonts/` |

We fork Excaliself on GitHub so upstream history and attribution stay visible, and
we can merge fixes from `maciekzygmunt/excaliself` when it makes sense.

**Not in this public tree:** KONA-only private deployment automation and optional
admin features we have not open-sourced. The app here is self-contained for
Docker Compose / source builds.

Questions: open a [GitHub Discussion](https://github.com/KONA-Consulting/rakugaki/discussions)
or issue.
# Vendra — Logo Guidelines

## 1. The logo

**Idea:** a receipt whose torn edge is a row of v's, with a v printed on it. A receipt means a completed sale, so the
mark says "commerce" without the usual bag or cart. The v appears twice: printed on the paper and in the torn edge.

**Versions** (all in `logo/`):

| Version | Use it for | File |
|---|---|---|
| Horizontal | Default: headers, docs, email | `vendra-horizontal-color.svg` |
| Stacked | Square or narrow spaces | `vendra-stacked-color.svg` |
| Symbol | Avatars, app icons, anywhere the name is already shown | `vendra-symbol-color.svg` |
| Symbol, small cut | Anything under 24 px (favicons) | `vendra-symbol-small.svg` |
| Wordmark | When the symbol appears nearby | `vendra-wordmark.svg` |

Each version also comes in `-black`, `-white` and `-mono-d61f5b`. The lockups also come in `-reversed`, for dark
backgrounds. The plain file (no suffix) is the black master.

The wordmark is Geist SemiBold at -2 % tracking, outlined to paths. Never retype it.

## 2. Clear space

Keep a clear zone of **1 × T** on every side. T is the width of one tooth on the receipt's torn edge, a third of the
receipt's width. The zone scales with the logo.

## 3. Minimum size

| Version | Screen | Print |
|---|---|---|
| Horizontal | 100 px wide | 25 mm wide |
| Stacked | 64 px wide | 16 mm wide |
| Symbol | 24 px | 6 mm |
| Symbol, small cut | 16 px | 4 mm |

## 4. Colour

| Name | HEX | RGB | CMYK (approx.) | Use |
|---|---|---|---|---|
| Raspberry | `#D61F5B` | 214 31 91 | 0 86 57 16 | Symbol, brand moments, app-icon tile |
| Ink | `#16161A` | 22 22 26 | 15 15 0 90 | Wordmark, text, admin icon |
| Paper | `#FAF7F2` | 250 247 242 | 0 1 3 2 | Warm background |

- Raspberry on white has a contrast of 4.99:1, and on Paper 4.67:1. Both pass WCAG AA for text and graphics.
- Raspberry on Ink is only 3.6:1. Use it there for the symbol, never for small text.
- The CMYK values are conversions. Match Raspberry with a Pantone guide before print, starting with 1925 C.

**Approved logo and background pairs:**
- full colour on white or Paper
- reversed (Raspberry symbol, white wordmark) on Ink
- white on Raspberry
- black on white

On photos, use the white or black version on a calm area.

## 5. Icons

| Where | Storefront | Admin |
|---|---|---|
| Browser tab | `apps/storefront/app/icon.svg` (Raspberry) | `apps/admin/app/icon.svg` (Ink, white in dark mode) |
| Home screen | `apps/*/app/apple-icon.png` (white receipt on a Raspberry tile) | same, on an Ink tile |
| Full set (ICO, PNG, manifest) | `web/` | `admin-web/` |

## 6. Typography

- **UI and headings:** Geist, loaded through `next/font`.
- **Code:** Geist Mono.
- **Licence:** both are under the SIL Open Font License, which allows logo use.

## 7. Don'ts

- Don't stretch, squash or rotate the logo.
- Don't recolour it outside the palette.
- Don't add shadows, outlines, gradients or effects.
- Don't move or resize the parts of a lockup.
- Don't use the master symbol under 24 px. Use the small cut there.
- Don't place the logo on busy backgrounds without a container.

## 8. Files

- `logo/`: SVG masters and variants
- `web/`, `admin-web/`: favicon and app-icon sets for each app
- `presentation/board.html`: the presentation board with mockups (open it in a browser)

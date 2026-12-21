// Vendra's mark (apps/storefront/app/icon.svg), as a data URL: the API docs' tab icon, with no
// file to serve.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="28 28 200 200"><path fill="#D61F5B" fill-rule="evenodd" d="M40 48 A20 20 0 0 1 60 28 H196 A20 20 0 0 1 216 48 L216 198.67 L186.67 228 L157.33 198.67 L128 228 L98.67 198.67 L69.33 228 L40 198.67 Z M128 158 L77.19 70 L118.76 70 L128 86 L137.24 70 L178.81 70 Z"/></svg>`

export const BRAND_ICON = `data:image/svg+xml,${encodeURIComponent(svg)}`

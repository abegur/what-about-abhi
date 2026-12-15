// lib/slug.ts
/** "Nightly regression" -> "nightly-regression": how a row inside a card is named in analytics. */
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

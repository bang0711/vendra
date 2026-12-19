import Image from "next/image"
import type { Section } from "@/lib/sections"
import type { Product } from "@/lib/data"
import { formatPrice, imageUrl } from "@/lib/format"

/** Renders the shop's page sections. Used by the storefront and the studio preview, so no server-only code here. */
export function Sections({
  sections,
  products,
}: {
  sections: Section[]
  products: Product[]
}) {
  return sections.map((s, i) => {
    if (s.type === "hero")
      return (
        <section
          key={i}
          className="relative overflow-hidden bg-(--accent) px-6 py-24 text-center text-white"
        >
          {s.imageId && (
            <Image
              src={imageUrl(s.imageId)}
              alt=""
              fill
              priority={i === 0}
              className="object-cover opacity-50"
            />
          )}
          <div className="relative mx-auto max-w-2xl">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {s.heading}
            </h1>
            {s.subheading && (
              <p className="mt-4 text-lg opacity-90">{s.subheading}</p>
            )}
          </div>
        </section>
      )
    if (s.type === "products")
      return (
        <section key={i} className="mx-auto max-w-5xl px-6 py-16">
          {s.title && (
            <h2 className="mb-8 text-2xl font-semibold">{s.title}</h2>
          )}
          {products.length === 0 ? (
            <p className="text-zinc-500">No products yet.</p>
          ) : (
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <li key={p.id}>
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-zinc-100">
                    {p.imageId && (
                      <Image
                        src={imageUrl(p.imageId)}
                        alt={p.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="mt-3 flex justify-between gap-4">
                    <h3 className="font-medium">{p.name}</h3>
                    <span className="font-medium text-(--accent)">
                      {formatPrice(p.priceCents)}
                    </span>
                  </div>
                  {p.description && (
                    <p className="mt-1 text-sm text-zinc-600">
                      {p.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )
    return (
      <section
        key={i}
        className="mx-auto max-w-2xl px-6 py-12 text-lg leading-8 whitespace-pre-line"
      >
        {s.body}
      </section>
    )
  })
}

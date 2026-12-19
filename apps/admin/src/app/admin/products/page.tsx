import Link from "next/link"
import { getProducts } from "@/lib/data"
import { formatPrice } from "@/lib/format"
import { saveProduct } from "../actions"
import { button } from "../ui"
import { ProductFields } from "./ProductFields"

export default async function ProductsPage() {
  const products = await getProducts(false)
  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <section>
        <h1 className="mb-4 text-2xl font-semibold">Products</h1>
        {products.length === 0 ? (
          <p className="text-zinc-500">No products yet. Add one below.</p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
            {products.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/products/${p.id}`}
                  className="flex justify-between gap-4 px-4 py-3 hover:bg-zinc-50"
                >
                  <span>
                    {p.name}
                    {!p.published && (
                      <span className="ml-2 rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">
                        Draft
                      </span>
                    )}
                  </span>
                  <span className="text-zinc-600">
                    {formatPrice(p.priceCents)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form action={saveProduct} className="flex max-w-lg flex-col gap-5">
        <h2 className="text-xl font-semibold">New product</h2>
        <ProductFields />
        <button className={button}>Add product</button>
      </form>
    </div>
  )
}

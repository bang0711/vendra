import { notFound } from "next/navigation"
import { getProduct } from "@/lib/data"
import { deleteProduct, saveProduct } from "../../actions"
import { button } from "../../ui"
import { ProductFields } from "../ProductFields"

export default async function EditProductPage({
  params,
}: PageProps<"/admin/products/[id]">) {
  const id = Number((await params).id)
  const product = Number.isInteger(id) ? await getProduct(id) : null
  if (!product) notFound()

  return (
    <div className="flex max-w-lg flex-col gap-8">
      <form action={saveProduct} className="flex flex-col gap-5">
        <h1 className="text-2xl font-semibold">Edit product</h1>
        <ProductFields product={product} />
        <button className={button}>Save</button>
      </form>
      <form action={deleteProduct}>
        <input type="hidden" name="id" value={product.id} />
        <button className="text-sm text-red-600 hover:underline">
          Delete product
        </button>
      </form>
    </div>
  )
}

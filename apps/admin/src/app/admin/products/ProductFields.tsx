import Image from "next/image"
import type { Product } from "@/lib/data"
import { imageUrl } from "@/lib/format"
import { IMAGE_ACCEPT, input, label } from "../ui"

/** Fields shared by the "new product" and "edit product" forms. */
export function ProductFields({ product }: { product?: Product }) {
  return (
    <>
      {product && <input type="hidden" name="id" value={product.id} />}
      <label className={label}>
        Name
        <input
          name="name"
          defaultValue={product?.name}
          required
          maxLength={200}
          className={input}
        />
      </label>
      <label className={label}>
        Price (USD)
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          required
          defaultValue={product ? product.priceCents / 100 : ""}
          className={input}
        />
      </label>
      <label className={label}>
        Description
        <textarea
          name="description"
          defaultValue={product?.description}
          rows={3}
          className={input}
        />
      </label>
      <label className={label}>
        Image
        {product?.imageId && (
          <Image
            src={imageUrl(product.imageId)}
            alt=""
            width={96}
            height={96}
            className="size-24 rounded object-cover"
          />
        )}
        <input type="file" name="image" accept={IMAGE_ACCEPT} />
      </label>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="published"
          defaultChecked={product?.published}
        />
        Published (visible in the shop)
      </label>
    </>
  )
}

import Image from "next/image"
import { getProducts, getShop } from "@/lib/data"
import { imageUrl } from "@/lib/format"
import { Sections } from "./Sections"

export default async function Home() {
  const [shop, products] = await Promise.all([getShop(), getProducts(true)])
  return (
    <div
      style={{ "--accent": shop.accentColor } as React.CSSProperties}
      className="flex flex-1 flex-col bg-white text-zinc-900"
    >
      <header className="mx-auto flex w-full max-w-5xl items-center gap-3 px-6 py-5">
        {shop.logoImageId && (
          <Image
            src={imageUrl(shop.logoImageId)}
            alt=""
            width={40}
            height={40}
            className="size-10 rounded object-contain"
          />
        )}
        <span className="text-xl font-semibold">{shop.name}</span>
        {shop.tagline && (
          <span className="text-zinc-500">· {shop.tagline}</span>
        )}
      </header>
      <main className="flex-1">
        <Sections sections={shop.sections} products={products} />
      </main>
    </div>
  )
}

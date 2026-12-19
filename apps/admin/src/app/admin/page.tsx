import Image from "next/image"
import { getShop } from "@/lib/data"
import { imageUrl } from "@/lib/format"
import { saveBranding } from "./actions"
import { button, IMAGE_ACCEPT, input, label } from "./ui"

export default async function BrandingPage() {
  const shop = await getShop()
  return (
    <form action={saveBranding} className="flex max-w-lg flex-col gap-5">
      <h1 className="text-2xl font-semibold">Branding</h1>
      <label className={label}>
        Shop name
        <input
          name="name"
          defaultValue={shop.name}
          required
          maxLength={100}
          className={input}
        />
      </label>
      <label className={label}>
        Tagline
        <input
          name="tagline"
          defaultValue={shop.tagline}
          maxLength={200}
          className={input}
        />
      </label>
      <label className={label}>
        Accent color
        <input
          type="color"
          name="accentColor"
          defaultValue={shop.accentColor}
          className="h-10 w-20"
        />
      </label>
      <label className={label}>
        Logo
        {shop.logoImageId && (
          <Image
            src={imageUrl(shop.logoImageId)}
            alt="Current logo"
            width={64}
            height={64}
            className="size-16 object-contain"
          />
        )}
        <input type="file" name="logo" accept={IMAGE_ACCEPT} />
      </label>
      <button className={button}>Save</button>
    </form>
  )
}

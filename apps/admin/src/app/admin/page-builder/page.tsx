import { getProducts, getShop } from "@/lib/data"
import { saveSections } from "../actions"
import { SectionsEditor } from "./SectionsEditor"

export default async function PageBuilderPage() {
  const [shop, products] = await Promise.all([getShop(), getProducts(true)])
  return (
    <SectionsEditor
      // Remount after each save so the editor picks up image ids assigned on the server.
      key={JSON.stringify(shop.sections)}
      initial={shop.sections}
      products={products}
      accentColor={shop.accentColor}
      saveAction={saveSections}
    />
  )
}

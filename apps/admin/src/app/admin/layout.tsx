import Link from "next/link"

const nav = [
  { href: "/admin", label: "Branding" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/page-builder", label: "Page" },
]

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 bg-zinc-50 text-zinc-900">
      <aside className="flex w-56 shrink-0 flex-col gap-1 border-r border-zinc-200 bg-white p-4">
        <p className="mb-4 px-3 text-sm font-semibold tracking-wide text-zinc-500 uppercase">
          Studio
        </p>
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className="rounded-md px-3 py-2 hover:bg-zinc-100"
          >
            {n.label}
          </Link>
        ))}
        <Link
          href="/"
          className="mt-auto rounded-md px-3 py-2 text-zinc-500 hover:bg-zinc-100"
        >
          View shop ↗
        </Link>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  )
}

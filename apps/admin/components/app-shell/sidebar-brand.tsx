import Link from "next/link"

import { Logo } from "@workspace/ui/components/logo"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"

// `size="lg"` keeps the 32px tile intact on the collapsed rail; `sr-only` drops the
// text from the row there but keeps it as the button's accessible name. The `!` sizes beat the
// button's own `[&_svg]:size-4`: 28px expanded, 20px on the rail.
export function SidebarBrand() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          tooltip="Vendra Admin"
          render={<Link href="/" />}
        >
          <span className="flex size-8 shrink-0 items-center justify-center">
            <Logo
              variant="symbol"
              aria-hidden="true"
              className="size-7! text-brand group-data-[collapsible=icon]:size-5!"
            />
          </span>

          <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:sr-only">
            <span className="truncate text-sm font-semibold">Vendra</span>
          </span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

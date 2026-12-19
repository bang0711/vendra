import { Separator } from "@workspace/ui/components/separator"
import { SidebarTrigger } from "@workspace/ui/components/sidebar"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

import { HeaderBreadcrumb } from "./header-breadcrumb"
import { ViewStoreButton } from "./view-store-button"

export function AppHeader() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <TooltipAction label="Toggle sidebar" side="bottom" align="start">
        <SidebarTrigger />
      </TooltipAction>

      <Separator orientation="vertical" className="my-auto h-4" />

      <HeaderBreadcrumb />

      <div className="ml-auto">
        <ViewStoreButton />
      </div>
    </header>
  )
}

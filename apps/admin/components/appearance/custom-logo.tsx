import Image from "next/image"

import { cn } from "@workspace/ui/lib/utils"

import { logoSrc } from "@/lib/appearance"

/** The owner's logo (Admin > Appearance). Size it with `h-*`; it keeps its own width. */
export function CustomLogo({
  path,
  className,
}: {
  path: string
  className?: string
}) {
  return (
    <Image
      src={logoSrc(path)}
      alt=""
      width={160}
      height={40}
      className={cn("w-auto max-w-40 object-contain", className)}
    />
  )
}

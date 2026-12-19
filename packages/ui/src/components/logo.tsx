import type { ComponentProps } from "react"

// Source of truth: brand/logo/*.svg (receipt symbol + Geist SemiBold wordmark, outlined).
const MARK =
  "M58 46 A18 18 0 0 1 76 28 H180 A18 18 0 0 1 198 46 L198 204.67 L174.67 228 L151.33 204.67 L128 228 L104.67 204.67 L81.33 228 L58 204.67 Z M128 158 L78.35 72 L108.37 72 L128 106 L147.63 72 L177.65 72 Z"
const WORD =
  "M56.50-53L43-53L29.30-13.10L15.50-53L2.10-53L21.70 0L36.90 0 M58.20-26.50C58.20-9.70 68.60 1.20 84.40 1.20C95.90 1.20 105.50-5.10 108.60-15.30L95.40-16.30C93.50-11.70 89.20-9 84.40-9C76.90-9 72.30-14.20 71.70-23L109.40-23L109.30-26.20C109.10-45 98-54.20 84.40-54.20C68.60-54.20 58.20-43.30 58.20-26.50M71.90-31.60C72.90-39.30 77.40-44 84.40-44C90-44 95-40.60 96-31.60 M117.80-53L117.80 0L130.80 0L130.80-30C130.80-38.80 134.80-43.70 141.90-43.70C148.70-43.70 151-38.80 151-30L151 0L163.90 0L163.90-34.10C163.90-46 157.50-54.20 145.80-54.20C138.70-54.20 132.70-51.40 129.80-44.40L129.50-53 M222.90-71L209.90-71L209.90-45.90C206.90-51.10 200.90-54.20 194.10-54.20C180.30-54.20 171.70-43.50 171.70-26.50C171.70-9.50 180.30 1.20 194.10 1.20C201.30 1.20 207.40-2.10 210.30-7.50L210.60 0L222.90 0M185-26.50C185-37.30 190-44.10 197.90-44.10C205.70-44.10 210.80-37.30 210.80-26.50C210.80-16 205.80-9.20 197.90-9.20C190.10-9.20 185-16 185-26.50 M233.50-53L233.50 0L246.50 0L246.50-30.20C246.50-38.70 250-42.90 258.50-42.90L263.60-42.90L263.60-53L258.60-53C251.80-53 247.90-49.60 245.90-42.70L245.60-53 M269-36.90L282.20-36.10C283.50-41.90 287.10-44.90 292.70-44.90C299.60-44.90 303-41 303.10-33L288.20-30C275.80-27.50 268.20-24.20 268.20-13.90C268.20-4.50 276.60 1.20 287.20 1.20C296.40 1.20 302.40-2.80 304.80-8C305.80 0.20 314.30 0.10 318.40 0.10L321.40 0L321.40-9.40L319.40-9.40C317.40-9.40 316.10-10.20 316.10-13.30L316.10-31.40C316.10-46.30 308-54.20 292.70-54.20C279.70-54.20 271.10-47.80 269-36.90M281.50-14.30C281.50-20.40 286.60-21.10 293.30-22.40L303.30-24.20L303.30-23.60C303.30-13.10 297.90-7.90 290.70-7.90C284.50-7.90 281.50-10.70 281.50-14.30"

// Tight boxes around the artwork, so `h-*` sizes the visible logo.
const VIEW_BOX = {
  symbol: "58 28 140 200",
  horizontal: "58 28 732 200",
  wordmark: "2 -71 320 73",
} as const

type LogoProps = Omit<ComponentProps<"svg">, "viewBox"> & {
  variant?: keyof typeof VIEW_BOX
  /** Colours the receipt only, e.g. "text-brand"; the rest follows `className`. */
  markClassName?: string
}

/** Vendra logo. Colour with `text-*` (paths use currentColor); size with `h-*`. */
function Logo({ variant = "horizontal", markClassName, ...props }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={VIEW_BOX[variant]}
      role="img"
      aria-label="Vendra"
      {...props}
    >
      {variant !== "wordmark" && (
        <path
          className={markClassName}
          fill="currentColor"
          fillRule="evenodd"
          d={MARK}
        />
      )}

      {variant !== "symbol" && (
        <path
          fill="currentColor"
          fillRule="evenodd"
          transform={
            variant === "horizontal"
              ? "translate(246.45 204.67) scale(1.69)"
              : undefined
          }
          d={WORD}
        />
      )}
    </svg>
  )
}

export { Logo }
export type { LogoProps }

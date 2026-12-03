import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline: "border-border bg-background hover:bg-muted hover:text-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-muted hover:text-foreground",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 gap-1.5 px-3",
        sm: "h-8 gap-1 rounded-md px-2.5 text-[0.8rem]",
        lg: "h-10 gap-1.5 px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
        xs: "h-7 px-2 text-xs",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

/** Minimal slot to support `asChild` (render child element with merged props). */
function Slot({ children, ...props }: { children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  if (React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>
    const childProps = (child.props ?? {}) as Record<string, unknown>
    const merged: Record<string, unknown> = { ...(props as Record<string, unknown>), ...childProps }
    // merge className
    const cls = [props.className, childProps.className].filter(Boolean).join(" ")
    if (cls) merged.className = cls
    // merge event handlers
    const srcProps = props as Record<string, unknown>
    for (const key of Object.keys(srcProps)) {
      if (/^on[A-Z]/.test(key) && typeof srcProps[key] === "function" && typeof childProps[key] === "function") {
        const a = srcProps[key] as (e: unknown) => void
        const b = childProps[key] as (e: unknown) => void
        merged[key] = (e: unknown) => { a(e); b(e); }
      }
    }
    return React.cloneElement(child, merged)
  }
  return <>{children}</>
}

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">,
    VariantProps<typeof buttonVariants> {
  className?: string
  asChild?: boolean
}

function Button({ className, variant, size, asChild = false, children, ...props }: ButtonProps) {
  const cls = cn(buttonVariants({ variant, size, className }))
  if (asChild) {
    return (
      <Slot className={cls} {...(props as React.HTMLAttributes<HTMLElement>)}>
        {children}
      </Slot>
    )
  }
  return (
    <button data-slot="button" className={cls} {...props}>
      {children}
    </button>
  )
}

export { Button, buttonVariants }

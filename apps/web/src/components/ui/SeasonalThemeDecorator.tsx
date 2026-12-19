"use client"

import { useEffect } from "react"
import { useSeasonalTheme } from "@/hooks/useSeasonalTheme"

/**
 * Component that applies seasonal theme styles to the document
 * This should be placed at a high level in the component tree (e.g., in TraditionalLayout)
 */
export function SeasonalThemeDecorator() {
  const { name, colors, backgroundImage } = useSeasonalTheme()

  useEffect(() => {
    // Apply CSS custom properties for the seasonal theme
    const root = document.documentElement

    // Set theme colors
    root.style.setProperty("--color-primary", colors.primary)
    root.style.setProperty("--color-secondary", colors.secondary)
    root.style.setProperty("--color-accent", colors.accent)
    root.style.setProperty("--color-background", colors.background)
    root.style.setProperty("--color-foreground", colors.text)

    // Apply pattern class to body
    if (backgroundImage) {
      document.body.classList.add(`pattern-${backgroundImage}`)
    } else {
      document.body.classList.remove("pattern-lotus")
      document.body.classList.remove("pattern-snowflake")
      document.body.classList.remove("pattern-heart")
      document.body.classList.remove("pattern-doodle")
    }

    // Add festive body class
    document.body.classList.add(`festival-${name}`)

    return () => {
      // Cleanup on unmount
      root.style.removeProperty("--color-primary")
      root.style.removeProperty("--color-secondary")
      root.style.removeProperty("--color-accent")
      root.style.removeProperty("--color-background")
      root.style.removeProperty("--color-foreground")

      document.body.classList.remove("pattern-lotus")
      document.body.classList.remove("pattern-snowflake")
      document.body.classList.remove("pattern-heart")
      document.body.classList.remove("pattern-doodle")

      document.body.classList.remove(`festival-${name}`)
    }
  }, [name, colors, backgroundImage])

  return null
}

/**
 * Hook to get CSS classes for seasonal theme
 */
export function useSeasonalClasses() {
  const { name } = useSeasonalTheme()

  return {
    festiveBody: `festival-${name}`,
  }
}

/**
 * Decorate a section with seasonal styles
 */
interface SeasonalSectionProps {
  children: React.ReactNode
  className?: string
}

export function SeasonalSection({ children, className = "" }: SeasonalSectionProps) {
  const { colors, backgroundImage } = useSeasonalTheme()

  const style: React.CSSProperties = {
    backgroundColor: colors.background,
    color: colors.text,
  }

  // Add background pattern if available
  const patternStyle: React.CSSProperties = {}
  if (backgroundImage === "pattern-lotus") {
    patternStyle.backgroundImage = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23${colors.primary.replace('#', '')}' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
  }

  return (
    <div style={{ ...style, ...patternStyle }} className={className}>
      {children}
    </div>
  )
}

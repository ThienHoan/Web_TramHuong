"use client"

import { useEffect, useState } from "react"

type SeasonalTheme = "default" | "tet" | "christmas" | "mid-autumn" | "valentine" | "easter"

interface SeasonalThemeData {
  name: SeasonalTheme
  startDate: Date
  endDate: Date
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    text: string
  }
  backgroundImage?: string
  icons?: {
    header?: string
    footer?: string
    hero?: string
  }
}

// Festivals in Vietnamese lunar calendar and international
const SEASONAL_THEMES: SeasonalThemeData[] = [
  {
    name: "tet",
    startDate: new Date(new Date().getFullYear(), 0, 1), // Jan 1 (Dương lịch) - có thể調整
    endDate: new Date(new Date().getFullYear(), 0, 15), // Jan 15
    colors: {
      primary: "#b91c1c", // Red - symbol of luck and prosperity
      secondary: "#f59e0b", // Gold/Amber
      accent: "#fef08a", // Light yellow
      background: "#fef2f2", // Light red background
      text: "#7f1d1d", // Dark red text
    },
    backgroundImage: "pattern-lotus",
    icons: {
      header: "fire",
      footer: "sparkles",
      hero: "fireworks",
    },
  },
  {
    name: "christmas",
    startDate: new Date(new Date().getFullYear(), 11, 24), // Dec 24
    endDate: new Date(new Date().getFullYear(), 11, 26), // Dec 26
    colors: {
      primary: "#166534", // Christmas green
      secondary: "#dc2626", // Christmas red
      accent: "#fbbf24", // Gold
      background: "#f0fdf4", // Light green
      text: "#14532d", // Dark green
    },
    backgroundImage: "pattern-snowflake",
    icons: {
      header: "bell",
      footer: "gift",
      hero: "star",
    },
  },
  {
    name: "mid-autumn",
    startDate: new Date(new Date().getFullYear(), 8, 15), // Sep 15 (Lunar)
    endDate: new Date(new Date().getFullYear(), 8, 16), // Sep 16 (Lunar)
    colors: {
      primary: "#d97706", // Orange/Tangerine
      secondary: "#92400e", // Dark amber
      accent: "#fef3c7", // Light cream
      background: "#fffbeb", // Light yellow
      text: "#78350f", // Dark brown
    },
    backgroundImage: "pattern-lotus",
    icons: {
      header: "moon",
      footer: "lantern",
      hero: "star",
    },
  },
  {
    name: "valentine",
    startDate: new Date(new Date().getFullYear(), 1, 13), // Feb 13
    endDate: new Date(new Date().getFullYear(), 1, 15), // Feb 15
    colors: {
      primary: "#e11d48", // Valentine red
      secondary: "#f472b6", // Pink
      accent: "#fce7f3", // Light pink
      background: "#fdf2f8", // Very light pink
      text: "#9f1239", // Dark pink
    },
    backgroundImage: "pattern-heart",
    icons: {
      header: "heart",
      footer: "gift",
      hero: "flower",
    },
  },
  {
    name: "easter",
    startDate: new Date(new Date().getFullYear(), 2, 1), // Mar 1
    endDate: new Date(new Date().getFullYear(), 2, 31), // Mar 31
    colors: {
      primary: "#8b5cf6", // Easter purple
      secondary: "#10b981", // Easter green
      accent: "#fef08a", // Yellow
      background: "#f5f3ff", // Light purple
      text: "#5b21b6", // Dark purple
    },
    backgroundImage: "pattern-doodle",
    icons: {
      header: "egg",
      footer: "rabbit",
      hero: "star",
    },
  },
]

/**
 * Determines the current seasonal theme based on date ranges
 * Returns the active theme or 'default' if no festival is active
 */
export function useSeasonalTheme(): SeasonalThemeData {
  const [activeTheme, setActiveTheme] = useState<SeasonalThemeData>({
    name: "default",
    startDate: new Date(),
    endDate: new Date(),
    colors: {
      primary: "#3b3028",
      secondary: "#b99863",
      accent: "#f4f0e7",
      background: "#f8f5ee",
      text: "#302e28",
    },
  })

  useEffect(() => {
    const updateTheme = () => {
      const now = new Date()

      // Check each theme's date range
      for (const theme of SEASONAL_THEMES) {
        const start = new Date(theme.startDate)
        const end = new Date(theme.endDate)

        // Adjust for lunar calendar (simplified: add ~1 month for lunar to solar)
        // For more accurate lunar dates, use a lunar calendar library
        if (now >= start && now <= end) {
          setActiveTheme(theme)
          return
        }
      }

      // Default to traditional theme
      setActiveTheme({
        name: "default",
        startDate: new Date(),
        endDate: new Date(),
        colors: {
          primary: "#3b3028",
          secondary: "#b99863",
          accent: "#f4f0e7",
          background: "#f8f5ee",
          text: "#302e28",
        },
      })
    }

    updateTheme()
    const interval = setInterval(updateTheme, 86400000) // Update daily
    return () => clearInterval(interval)
  }, [])

  return activeTheme
}

/**
 * Get all available seasonal themes
 */
export function getSeasonalThemes(): SeasonalThemeData[] {
  return SEASONAL_THEMES
}

/**
 * Check if a specific festival is currently active
 */
export function isFestivalActive(festival: string): boolean {
  const now = new Date()
  const theme = SEASONAL_THEMES.find((t) => t.name === festival)

  if (!theme) return false

  const start = new Date(theme.startDate)
  const end = new Date(theme.endDate)

  return now >= start && now <= end
}

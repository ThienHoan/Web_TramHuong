"use client"

import { useEffect, useState } from "react"

export type SeasonalTheme = "default" | "tet" | "christmas" | "mid-autumn" | "valentine" | "easter"

export interface SeasonalThemeData {
  name: SeasonalTheme
  label: { vi: string; en: string }
  bannerText: { vi: string; en: string }
  ctaLabel: { vi: string; en: string }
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

const DEFAULT_THEME: SeasonalThemeData = {
  name: "default",
  label: { vi: "Thiên Phúc", en: "Thiên Phúc" },
  bannerText: {
    vi: "Ưu đãi 15% cho đơn hàng đầu tiên · Miễn phí giao hàng từ 500.000đ",
    en: "15% off your first order · Free shipping from 500,000đ",
  },
  ctaLabel: { vi: "Khám phá", en: "Explore" },
  startDate: new Date(),
  endDate: new Date(),
  colors: {
    primary: "#34473b",
    secondary: "#756c5e",
    accent: "#b99863",
    background: "#f8f5ee",
    text: "#302e28",
  },
}

// Refined palettes harmonized with Thiên Phúc's warm parchment & deep editorial aesthetic
const SEASONAL_THEMES: SeasonalThemeData[] = [
  {
    name: "tet",
    label: { vi: "Tết Cổ Truyền", en: "Lunar New Year" },
    bannerText: {
      vi: "An Khang Thịnh Vượng · Quà biếu Trầm Hương Tết — Ưu đãi 15% cho đơn đầu tiên",
      en: "Lunar New Year · Agarwood Gift Sets — 15% off your first order",
    },
    ctaLabel: { vi: "Chọn quà Tết", en: "Shop Tet Gifts" },
    startDate: new Date(new Date().getFullYear(), 0, 20),
    endDate: new Date(new Date().getFullYear(), 1, 10),
    colors: {
      primary: "#7c2d23", // Warm lacquered crimson
      secondary: "#8c6d3f", // Antique gold
      accent: "#c9a461", // Warm gold
      background: "#f9f4eb", // Warm ivory
      text: "#2f241d",
    },
    backgroundImage: "pattern-lotus",
    icons: {
      header: "sparkles",
      footer: "sparkles",
      hero: "fireworks",
    },
  },
  {
    name: "christmas",
    label: { vi: "Giáng Sinh An Lành", en: "Peaceful Christmas" },
    bannerText: {
      vi: "Giáng Sinh An Lành · Thắp nén trầm ấm áp sum vầy — Ưu đãi 15% đơn đầu tiên",
      en: "Peaceful Christmas · Warm agarwood gifts for home — 15% off first order",
    },
    ctaLabel: { vi: "Xem quà tặng", en: "View Gifts" },
    startDate: new Date(new Date().getFullYear(), 11, 15),
    endDate: new Date(new Date().getFullYear(), 11, 26),
    colors: {
      primary: "#284636", // Deep pine green
      secondary: "#7c2d23", // Muted berry crimson
      accent: "#c49e5d", // Candlelight gold
      background: "#f6f5ef", // Winter parchment
      text: "#242c26",
    },
    backgroundImage: "pattern-snowflake",
    icons: {
      header: "snowflake",
      footer: "gift",
      hero: "star",
    },
  },
  {
    name: "mid-autumn",
    label: { vi: "Tết Trung Thu", en: "Mid-Autumn Festival" },
    bannerText: {
      vi: "Trung Thu Đoàn Viên · Thưởng trà, đốt trầm ngắm trăng — Ưu đãi 15% đơn đầu tiên",
      en: "Mid-Autumn Reunion · Tea & agarwood rituals — 15% off first order",
    },
    ctaLabel: { vi: "Chọn hộp quà", en: "Gift Sets" },
    startDate: new Date(new Date().getFullYear(), 8, 1),
    endDate: new Date(new Date().getFullYear(), 8, 25),
    colors: {
      primary: "#7a4a21", // Warm bronze amber
      secondary: "#5b4a3a",
      accent: "#c99b49", // Full-moon gold
      background: "#faf5ea",
      text: "#32261b",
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
    label: { vi: "Mùa Yêu Thương", en: "Valentine's Season" },
    bannerText: {
      vi: "Trao Hương An Yên · Quà tặng trầm hương tinh tế cho người thương",
      en: "Gift Calm & Scent · Thoughtful agarwood keepsakes for loved ones",
    },
    ctaLabel: { vi: "Chọn quà tặng", en: "Shop Gifts" },
    startDate: new Date(new Date().getFullYear(), 1, 10),
    endDate: new Date(new Date().getFullYear(), 1, 15),
    colors: {
      primary: "#7c3845", // Muted rosewood
      secondary: "#756c5e",
      accent: "#c49a7c", // Warm rose gold
      background: "#faf4f2",
      text: "#332628",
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
    label: { vi: "Hương Xuân Thanh Tịnh", en: "Spring Renewal" },
    bannerText: {
      vi: "Khởi đầu an yên · Thanh lọc không gian sống cùng trầm hương tự nhiên",
      en: "Spring Renewal · Purify your living space with natural agarwood",
    },
    ctaLabel: { vi: "Khám phá ngay", en: "Explore Now" },
    startDate: new Date(new Date().getFullYear(), 2, 25),
    endDate: new Date(new Date().getFullYear(), 3, 10),
    colors: {
      primary: "#3f5946", // Fresh sage forest
      secondary: "#756c5e",
      accent: "#b99863",
      background: "#f7f6ef",
      text: "#2c3028",
    },
    backgroundImage: "pattern-doodle",
    icons: {
      header: "sparkles",
      footer: "sparkles",
      hero: "star",
    },
  },
]

function getChineseLunarParts(date: Date): { month: number; day: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-chinese", {
      month: "numeric",
      day: "numeric",
    }).formatToParts(date)
    const monthStr = parts.find((p) => p.type === "month")?.value ?? ""
    const dayStr = parts.find((p) => p.type === "day")?.value ?? ""
    const month = parseInt(monthStr.replace(/\D/g, ""), 10)
    const day = parseInt(dayStr.replace(/\D/g, ""), 10)
    if (!Number.isFinite(month) || !Number.isFinite(day)) return null
    return { month, day }
  } catch {
    return null
  }
}

function resolveActiveTheme(now: Date): SeasonalThemeData {
  // Optional preview override via ?festival=tet|christmas|mid-autumn|valentine|easter|default
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("festival") as SeasonalTheme | null
    if (param === "default") return DEFAULT_THEME
    if (param) {
      const matched = SEASONAL_THEMES.find((t) => t.name === param)
      if (matched) return matched
    }
  }

  // 1. Lunar calendar holidays (Tết Nguyên Đán & Trung Thu)
  const lunar = getChineseLunarParts(now)
  if (lunar) {
    // Tết: 23 tháng Chạp (month 12, day >= 23) through mùng 10 tháng Giêng (month 1, day <= 10)
    if ((lunar.month === 12 && lunar.day >= 23) || (lunar.month === 1 && lunar.day <= 10)) {
      return SEASONAL_THEMES.find((t) => t.name === "tet") ?? DEFAULT_THEME
    }
    // Trung Thu: 1 tháng 8 through 16 tháng 8 Âm lịch
    if (lunar.month === 8 && lunar.day >= 1 && lunar.day <= 16) {
      return SEASONAL_THEMES.find((t) => t.name === "mid-autumn") ?? DEFAULT_THEME
    }
  }

  // 2. Solar calendar holidays (Christmas, Valentine, Easter/Spring)
  const m = now.getMonth() // 0-indexed
  const d = now.getDate()

  if (m === 11 && d >= 15 && d <= 26) {
    return SEASONAL_THEMES.find((t) => t.name === "christmas") ?? DEFAULT_THEME
  }
  if (m === 1 && d >= 10 && d <= 15) {
    return SEASONAL_THEMES.find((t) => t.name === "valentine") ?? DEFAULT_THEME
  }
  if ((m === 2 && d >= 25) || (m === 3 && d <= 10)) {
    return SEASONAL_THEMES.find((t) => t.name === "easter") ?? DEFAULT_THEME
  }

  // Fallback for Tet / Mid-Autumn only if Intl chinese calendar wasn't supported
  if (!lunar) {
    for (const theme of SEASONAL_THEMES) {
      if (now >= theme.startDate && now <= theme.endDate) {
        return theme
      }
    }
  }

  return DEFAULT_THEME
}

/**
 * Determines the current seasonal theme based on lunar & solar festival dates.
 */
export function useSeasonalTheme(): SeasonalThemeData {
  const [activeTheme, setActiveTheme] = useState<SeasonalThemeData>(DEFAULT_THEME)

  useEffect(() => {
    const updateTheme = () => {
      setActiveTheme(resolveActiveTheme(new Date()))
    }

    updateTheme()
    const interval = setInterval(updateTheme, 3600000) // Refresh hourly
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
  return resolveActiveTheme(new Date()).name === festival
}

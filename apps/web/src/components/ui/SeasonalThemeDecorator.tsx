"use client"

import { useEffect, useRef, useState } from "react"
import { useSeasonalTheme, type SeasonalTheme } from "@/hooks/useSeasonalTheme"

const AMBIENT_PARTICLES = [
  { left: "3%", delay: "0s", duration: "11s", size: 22, drift: "22px" },
  { left: "10%", delay: "2.4s", duration: "14s", size: 17, drift: "-18px" },
  { left: "18%", delay: "1.1s", duration: "12.5s", size: 20, drift: "20px" },
  { left: "27%", delay: "4.2s", duration: "15s", size: 16, drift: "-20px" },
  { left: "37%", delay: "0.5s", duration: "13s", size: 19, drift: "16px" },
  { left: "46%", delay: "3.1s", duration: "14.5s", size: 18, drift: "-14px" },
  { left: "55%", delay: "5.2s", duration: "12s", size: 21, drift: "18px" },
  { left: "64%", delay: "1.8s", duration: "15.5s", size: 16, drift: "-18px" },
  { left: "72%", delay: "3.8s", duration: "13.5s", size: 20, drift: "22px" },
  { left: "81%", delay: "0.9s", duration: "14s", size: 17, drift: "-16px" },
  { left: "89%", delay: "2.9s", duration: "12.5s", size: 22, drift: "14px" },
  { left: "95%", delay: "4.8s", duration: "15s", size: 18, drift: "-20px" },
]

function ParticleGlyph({ theme, size }: { theme: SeasonalTheme; size: number }) {
  if (theme === "tet") {
    // Stylized 5-petal apricot/peach blossom (hoa mai / hoa đào)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3c1.6 2.2 1.6 4.5 0 6.2-1.6-1.7-1.6-4 0-6.2zm8.5 6.2c-2.6.8-4.7.1-5.8-1.9 2.5-.8 4.6-.1 5.8 1.9zm-3.2 10c-1.7-2.1-1.5-4.4.3-5.9 1.7 2.1 1.5 4.4-.3 5.9zm-10.6 0c-1.8-1.5-2-3.8-.3-5.9 1.8 1.5 2 3.8.3 5.9zm-3.2-10c1.2-2 3.3-2.7 5.8-1.9-1.1 2-3.2 2.7-5.8 1.9z"
          fill="#d99b26"
          fillOpacity="0.88"
        />
        <circle cx="12" cy="12" r="2.2" fill="#9f2f23" fillOpacity="0.9" />
      </svg>
    )
  }

  if (theme === "christmas") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"
          stroke="#284636"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />
        <circle cx="12" cy="12" r="2.3" fill="#c49e5d" fillOpacity="0.85" />
      </svg>
    )
  }

  if (theme === "mid-autumn") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4L12 2z"
          fill="#c99b49"
          fillOpacity="0.5"
        />
      </svg>
    )
  }

  if (theme === "valentine") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 20s-7-4.5-7-9.5C5 8 7 6 9.5 6c1.4 0 2.5.8 2.5 1.9C12 6.8 13.1 6 14.5 6 17 6 19 8 19 10.5c0 5-7 9.5-7 9.5z"
          fill="#9e4756"
          fillOpacity="0.45"
        />
      </svg>
    )
  }

  // easter / spring renewal
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3c4 3 6 7 6 11a6 6 0 11-12 0c0-4 2-8 6-11z"
        fill="#5b7a62"
        fillOpacity="0.4"
      />
    </svg>
  )
}

const BURST_VECTORS = [
  { dx: "-26px", dy: "-30px", rot: "-25deg" },
  { dx: "0px", dy: "-38px", rot: "12deg" },
  { dx: "26px", dy: "-28px", rot: "30deg" },
  { dx: "-34px", dy: "4px", rot: "-40deg" },
  { dx: "34px", dy: "6px", rot: "40deg" },
  { dx: "-18px", dy: "26px", rot: "-15deg" },
  { dx: "18px", dy: "26px", rot: "20deg" },
]

interface BurstItem {
  id: number
  x: number
  y: number
}

function SnowmanOrnament() {
  return (
    <div className="seasonal-ornament seasonal-ornament-left" aria-hidden="true">
      <svg width="56" height="72" viewBox="0 0 56 72" fill="none">
        {/* Hat */}
        <rect x="18" y="6" width="20" height="10" rx="2" fill="#242c26" />
        <rect x="13" y="15" width="30" height="3.5" rx="1.75" fill="#7c2d23" />
        {/* Head */}
        <circle cx="28" cy="27" r="10.5" fill="#fffdf8" stroke="#d5cfc2" strokeWidth="1.2" />
        <circle cx="24.5" cy="25" r="1.4" fill="#242c26" />
        <circle cx="31.5" cy="25" r="1.4" fill="#242c26" />
        {/* Carrot nose */}
        <path d="M28 27.5l6 1.5-6 1.5z" fill="#d97706" />
        {/* Scarf */}
        <rect x="19" y="35.5" width="18" height="4.5" rx="2.2" fill="#8f281e" />
        <path d="M32 39l4 9-4 1.5-3-9.5z" fill="#8f281e" />
        {/* Body */}
        <circle cx="28" cy="52" r="14.5" fill="#fffdf8" stroke="#d5cfc2" strokeWidth="1.2" />
        <circle cx="28" cy="48" r="1.6" fill="#284636" />
        <circle cx="28" cy="54" r="1.6" fill="#284636" />
      </svg>
    </div>
  )
}

function SantaOrnament() {
  return (
    <div className="seasonal-ornament seasonal-ornament-right" aria-hidden="true">
      <svg width="58" height="68" viewBox="0 0 58 68" fill="none">
        {/* Santa Hat */}
        <path d="M15 26C17 13 27 7 38 11c5 2 8 6 9 11l-32 4z" fill="#9f2f23" />
        <circle cx="48" cy="22" r="4" fill="#fffdf8" />
        <rect x="13" y="24" width="30" height="6" rx="3" fill="#fffdf8" />
        {/* Face */}
        <circle cx="28" cy="36" r="11" fill="#fde2c8" />
        <circle cx="24" cy="34.5" r="1.4" fill="#2f241d" />
        <circle cx="32" cy="34.5" r="1.4" fill="#2f241d" />
        <circle cx="21.5" cy="37" r="2" fill="#e58f85" fillOpacity="0.55" />
        <circle cx="34.5" cy="37" r="2" fill="#e58f85" fillOpacity="0.55" />
        <circle cx="28" cy="37" r="2" fill="#c95b4e" />
        {/* Fluffy Beard */}
        <path
          d="M16 37c0 9 5.5 16 12 16s12-7 12-16c-3 2.5-6 3-12 3s-9-.5-12-3z"
          fill="#fffdf8"
          stroke="#e5dfd3"
          strokeWidth="1"
        />
        {/* Mustache */}
        <path d="M28 39c-3 0-5.5 1.5-6.5 3 2.5 1 4.5.5 6.5-1 2 1.5 4 2 6.5 1-1-1.5-3.5-3-6.5-3z" fill="#fffdf8" />
      </svg>
    </div>
  )
}

function CornerOrnament({ side, theme }: { side: "left" | "right"; theme: SeasonalTheme }) {
  if (theme === "christmas") {
    return side === "left" ? <SnowmanOrnament /> : <SantaOrnament />
  }

  if (theme === "valentine") {
    return (
      <div className={`seasonal-ornament seasonal-ornament-${side}`} aria-hidden="true">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 20s-7-4.5-7-9.5C5 8 7 6 9.5 6c1.4 0 2.5.8 2.5 1.9C12 6.8 13.1 6 14.5 6 17 6 19 8 19 10.5c0 5-7 9.5-7 9.5z"
            fill="#9e4756"
            fillOpacity="0.82"
            stroke="#d4af63"
            strokeWidth="1"
          />
        </svg>
      </div>
    )
  }

  if (theme === "easter") {
    return (
      <div className={`seasonal-ornament seasonal-ornament-${side}`} aria-hidden="true">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3c4 3 6 7 6 11a6 6 0 11-12 0c0-4 2-8 6-11z"
            fill="#5b7a62"
            fillOpacity="0.75"
            stroke="#c49e5d"
            strokeWidth="1"
          />
        </svg>
      </div>
    )
  }

  const isTet = theme === "tet"
  const bodyColor = isTet ? "#8f281e" : "#b87a28"
  const trimColor = "#d4af63"

  return (
    <div
      className={`seasonal-lantern seasonal-lantern-${side}`}
      aria-hidden="true"
    >
      <svg width="44" height="84" viewBox="0 0 44 84" fill="none">
        <line x1="22" y1="0" x2="22" y2="16" stroke={trimColor} strokeWidth="1.4" />
        <rect x="14" y="16" width="16" height="4" rx="1.5" fill={trimColor} />
        <ellipse cx="22" cy="36" rx="15" ry="17" fill={bodyColor} fillOpacity="0.92" stroke={trimColor} strokeWidth="1.2" />
        <ellipse cx="22" cy="36" rx="7" ry="16.5" stroke={trimColor} strokeOpacity="0.55" strokeWidth="1" />
        <rect x="14" y="52" width="16" height="4" rx="1.5" fill={trimColor} />
        <line x1="22" y1="56" x2="22" y2="76" stroke={trimColor} strokeWidth="1.4" />
        <line x1="18" y1="56" x2="17" y2="72" stroke={bodyColor} strokeOpacity="0.75" strokeWidth="1.2" />
        <line x1="26" y1="56" x2="27" y2="72" stroke={bodyColor} strokeOpacity="0.75" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

/**
 * Applies seasonal theme tokens, body classes, and restrained ambient + interactive holiday visuals.
 */
export function SeasonalThemeDecorator() {
  const { name, colors, backgroundImage } = useSeasonalTheme()
  const [bursts, setBursts] = useState<BurstItem[]>([])
  const burstIdRef = useRef(0)

  useEffect(() => {
    if (name === "default") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const handleClick = (e: MouseEvent) => {
      if (e.clientX === 0 && e.clientY === 0) return
      const id = ++burstIdRef.current
      setBursts((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }])
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id))
      }, 700)
    }

    document.addEventListener("click", handleClick, { passive: true })
    return () => document.removeEventListener("click", handleClick)
  }, [name])

  useEffect(() => {
    const root = document.documentElement
    const primaryDark = `color-mix(in srgb, ${colors.primary} 78%, #000)`

    if (name !== "default") {
      root.style.setProperty("--trad-primary", colors.primary)
      root.style.setProperty("--trad-primary-dark", primaryDark)
      root.style.setProperty("--trad-gold", colors.accent)
      root.style.setProperty("--trad-bg-light", colors.background)
      root.style.setProperty("--trad-red-900", primaryDark)
      root.style.setProperty("--seasonal-primary", colors.primary)
      root.style.setProperty("--seasonal-secondary", colors.secondary)
      root.style.setProperty("--seasonal-accent", colors.accent)
      root.style.setProperty("--seasonal-background", colors.background)
      root.style.setProperty("--seasonal-foreground", colors.text)

      root.style.setProperty("--color-primary", colors.primary)
      root.style.setProperty("--color-secondary", colors.secondary)
      root.style.setProperty("--color-accent", colors.accent)
      root.style.setProperty("--color-background", colors.background)
      root.style.setProperty("--color-foreground", colors.text)
      root.style.setProperty("--color-trad-primary", colors.primary)
      root.style.setProperty("--color-trad-primary-dark", primaryDark)
      root.style.setProperty("--color-trad-gold", colors.accent)
      root.style.setProperty("--color-trad-bg-light", colors.background)
      root.style.setProperty("--tp-link-fill", colors.primary)
      root.dataset.festival = name
    } else {
      root.style.removeProperty("--trad-primary")
      root.style.removeProperty("--trad-primary-dark")
      root.style.removeProperty("--trad-gold")
      root.style.removeProperty("--trad-bg-light")
      root.style.removeProperty("--trad-red-900")
      root.style.removeProperty("--seasonal-primary")
      root.style.removeProperty("--seasonal-secondary")
      root.style.removeProperty("--seasonal-accent")
      root.style.removeProperty("--seasonal-background")
      root.style.removeProperty("--seasonal-foreground")

      root.style.removeProperty("--color-primary")
      root.style.removeProperty("--color-secondary")
      root.style.removeProperty("--color-accent")
      root.style.removeProperty("--color-background")
      root.style.removeProperty("--color-foreground")
      root.style.removeProperty("--color-trad-primary")
      root.style.removeProperty("--color-trad-primary-dark")
      root.style.removeProperty("--color-trad-gold")
      root.style.removeProperty("--color-trad-bg-light")
      root.style.removeProperty("--tp-link-fill")
      delete root.dataset.festival
    }

    document.body.classList.remove("pattern-lotus", "pattern-snowflake", "pattern-heart", "pattern-doodle")
    if (backgroundImage) {
      document.body.classList.add(backgroundImage)
    }

    document.body.classList.add(`festival-${name}`)

    return () => {
      root.style.removeProperty("--trad-primary")
      root.style.removeProperty("--trad-primary-dark")
      root.style.removeProperty("--trad-gold")
      root.style.removeProperty("--trad-bg-light")
      root.style.removeProperty("--trad-red-900")
      root.style.removeProperty("--seasonal-primary")
      root.style.removeProperty("--seasonal-secondary")
      root.style.removeProperty("--seasonal-accent")
      root.style.removeProperty("--seasonal-background")
      root.style.removeProperty("--seasonal-foreground")

      root.style.removeProperty("--color-primary")
      root.style.removeProperty("--color-secondary")
      root.style.removeProperty("--color-accent")
      root.style.removeProperty("--color-background")
      root.style.removeProperty("--color-foreground")
      root.style.removeProperty("--color-trad-primary")
      root.style.removeProperty("--color-trad-primary-dark")
      root.style.removeProperty("--color-trad-gold")
      root.style.removeProperty("--color-trad-bg-light")
      root.style.removeProperty("--tp-link-fill")
      delete root.dataset.festival

      document.body.classList.remove("pattern-lotus", "pattern-snowflake", "pattern-heart", "pattern-doodle")
      document.body.classList.remove(`festival-${name}`)
    }
  }, [name, colors, backgroundImage])

  if (name === "default") return null

  return (
    <div className="seasonal-ambient-layer" aria-hidden="true">
      <CornerOrnament side="left" theme={name} />
      <CornerOrnament side="right" theme={name} />

      {AMBIENT_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="seasonal-particle"
          style={
            {
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              "--seasonal-drift": p.drift,
            } as React.CSSProperties
          }
        >
          <ParticleGlyph theme={name} size={p.size} />
        </span>
      ))}

      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="seasonal-burst-origin"
          style={{ left: burst.x, top: burst.y }}
        >
          {BURST_VECTORS.map((v, i) => (
            <span
              key={i}
              className="seasonal-burst-piece"
              style={
                {
                  "--burst-x": v.dx,
                  "--burst-y": v.dy,
                  "--burst-rot": v.rot,
                } as React.CSSProperties
              }
            >
              <ParticleGlyph theme={name} size={14} />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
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

  const patternStyle: React.CSSProperties = {}
  if (backgroundImage === "pattern-lotus") {
    patternStyle.backgroundImage = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23${colors.primary.replace("#", "")}' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
  }

  return (
    <div style={{ ...style, ...patternStyle }} className={className}>
      {children}
    </div>
  )
}

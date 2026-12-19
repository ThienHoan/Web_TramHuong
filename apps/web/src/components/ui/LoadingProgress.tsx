"use client"

import { useEffect, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

// Loading Progress Bar
function LoadingProgress() {
  const [progress, setProgress] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    // Reset progress on route change
    setProgress(0)
    setIsAnimating(true)

    // Animate progress on navigation
    const animationId = requestAnimationFrame(function animate(time) {
      const step = 10
      const newProgress = progress + step
      if (newProgress < 90) {
        setProgress(newProgress)
        requestAnimationFrame(animate)
      } else {
        setIsAnimating(false)
      }
    })

    return () => cancelAnimationFrame(animationId)
  }, [pathname, searchParams.toString()])

  useEffect(() => {
    // Reset when router is ready
    const handleRouteChangeStart = () => {
      setProgress(0)
      setIsAnimating(true)
    }

    const handleRouteChangeComplete = () => {
      setProgress(100)
      setTimeout(() => setProgress(0), 300)
      setIsAnimating(false)
    }

    const handleRouteChangeError = () => {
      setIsAnimating(false)
    }

    // Note: These events need to be handled in a useEffect
    // For simplicity, we're using the navigation effects above

    return () => {
      // Cleanup would go here
    }
  }, [])

  return (
    <div className="fixed left-0 top-0 z-[100] h-1.5 w-full bg-transparent">
      <div
        className={cn(
          "h-full bg-primary transition-all duration-300 ease-out",
          !isAnimating && "transition-none"
        )}
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

// Skip Navigation Link
interface SkipNavigationLinkProps {
  targetId?: string
  className?: string
}

function SkipNavigationLink({ targetId = "main-content", className }: SkipNavigationLinkProps) {
  const handleSkip = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const target = document.getElementById(targetId)
    if (target) {
      target.focus()
      target.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <a
      href={`#${targetId}`}
      onClick={handleSkip}
      className={cn(
        "fixed left-2 top-2 z-[101] -translate-y-12 bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        className
      )}
    >
      Bỏ qua điều hướng và vào nội dung
    </a>
  )
}

// Page Transition Wrapper
function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div key={pathname} className="animate-in fade-in duration-500">
      {children}
    </div>
  )
}

export { LoadingProgress, SkipNavigationLink, PageTransition }

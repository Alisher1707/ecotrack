import { useState, useEffect } from "react"

interface UseSplashOptions {
  minDuration?: number
  autoShow?: boolean
  dependencies?: any[]
}

export function useSplash({
  minDuration = 2000,
  autoShow = false,
  dependencies = []
}: UseSplashOptions = {}) {
  const [isLoading, setIsLoading] = useState(autoShow)
  const [progress, setProgress] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)

  const showSplash = () => {
    setIsLoading(true)
    setProgress(0)
    setStartTime(Date.now())
  }

  const hideSplash = () => {
    const currentTime = Date.now()
    const elapsed = startTime ? currentTime - startTime : 0
    const remainingTime = Math.max(0, minDuration - elapsed)

    setTimeout(() => {
      setIsLoading(false)
      setProgress(100)
    }, remainingTime)
  }

  const updateProgress = (newProgress: number) => {
    setProgress(Math.min(100, Math.max(0, newProgress)))
  }

  useEffect(() => {
    if (autoShow) {
      showSplash()
    }
  }, [autoShow])

  useEffect(() => {
    if (isLoading && startTime) {
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime
        const progressPercent = Math.min(100, (elapsed / minDuration) * 100)
        setProgress(progressPercent)

        if (progressPercent >= 100) {
          clearInterval(interval)
        }
      }, 50)

      return () => clearInterval(interval)
    }
  }, [isLoading, startTime, minDuration])

  // Auto-hide when dependencies are ready
  useEffect(() => {
    if (dependencies.length > 0) {
      const allReady = dependencies.every(dep => dep !== null && dep !== undefined)
      if (allReady && isLoading) {
        hideSplash()
      }
    }
  }, [dependencies, isLoading])

  return {
    isLoading,
    progress,
    showSplash,
    hideSplash,
    updateProgress
  }
}
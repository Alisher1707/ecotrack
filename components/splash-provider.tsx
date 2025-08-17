"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { SplashScreen } from "./splash-screen"

interface SplashContextType {
  isLoading: boolean
  showSplash: () => void
  hideSplash: () => void
}

const SplashContext = createContext<SplashContextType | undefined>(undefined)

interface SplashProviderProps {
  children: React.ReactNode
  enableSplash?: boolean
  minDuration?: number
}

export function SplashProvider({ 
  children, 
  enableSplash = true, 
  minDuration = 3000 
}: SplashProviderProps) {
  const [isLoading, setIsLoading] = useState(enableSplash)
  const [shouldShowSplash, setShouldShowSplash] = useState(false)

  useEffect(() => {
    if (enableSplash) {
      // Check if splash was already shown in this session
      const splashShown = sessionStorage.getItem('ecotrack-splash-shown')
      
      if (!splashShown) {
        setShouldShowSplash(true)
        sessionStorage.setItem('ecotrack-splash-shown', 'true')
      } else {
        setIsLoading(false)
      }
    } else {
      setIsLoading(false)
    }
  }, [enableSplash])

  const showSplash = () => {
    setIsLoading(true)
    setShouldShowSplash(true)
  }

  const hideSplash = () => {
    setIsLoading(false)
    setShouldShowSplash(false)
  }

  const handleSplashComplete = () => {
    setIsLoading(false)
    setShouldShowSplash(false)
  }

  const contextValue: SplashContextType = {
    isLoading,
    showSplash,
    hideSplash,
  }

  return (
    <SplashContext.Provider value={contextValue}>
      {shouldShowSplash && (
        <SplashScreen 
          onComplete={handleSplashComplete}
          minDuration={minDuration}
        />
      )}
      {!isLoading && children}
    </SplashContext.Provider>
  )
}

export function useSplash() {
  const context = useContext(SplashContext)
  if (context === undefined) {
    throw new Error("useSplash must be used within a SplashProvider")
  }
  return context
}
"use client"

import { useEffect, useState } from "react"

interface SplashScreenProps {
  onComplete: () => void
  minDuration?: number
}

export function SplashScreen({ onComplete, minDuration = 3000 }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onComplete, 500) // Wait for fade out animation
    }, minDuration)

    return () => {
      clearTimeout(timer)
    }
  }, [onComplete, minDuration])

  if (!isVisible) {
    return null
  }

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-green-50 via-blue-50 to-green-100 transition-opacity duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-blue-500 to-green-600 opacity-20"></div>
        <div 
          className="absolute inset-0 bg-repeat opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23059669' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      <div className="relative z-10 text-center max-w-4xl mx-auto px-6 sm:px-8 flex flex-col items-center justify-center min-h-screen">
        <div className="text-6xl sm:text-7xl lg:text-8xl mb-6 animate-pulse">
          🌱
        </div>
        <p className="text-3xl sm:text-4xl lg:text-5xl font-bold px-4 leading-relaxed" style={{ color: '#059669' }}>
          Join the Environmental Movement
        </p>
      </div>
    </div>
  )
}


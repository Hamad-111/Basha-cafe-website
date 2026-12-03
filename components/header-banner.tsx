"use client"

import React, { useState } from "react"
import { X } from "lucide-react"

interface HeaderBannerProps {
  text?: string
  dismissible?: boolean
}

export function HeaderBanner({
  text = "ZAINAB KAM KHAYA KRO",
  dismissible = true,
}: HeaderBannerProps) {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div
      role="region"
      aria-label="Header Banner"
      className="relative w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-zinc-950 py-3 sm:py-4 md:py-5 px-10 border-b-2 border-amber-600 shadow-2xl z-50 flex items-center justify-center text-center"
    >
      <p className="font-black tracking-wider text-xl sm:text-3xl md:text-5xl lg:text-6xl uppercase drop-shadow-sm text-zinc-950 leading-tight">
        {text}
      </p>

      {dismissible && (
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Close banner"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 rounded-full bg-black/15 hover:bg-black/30 text-zinc-950 transition-colors"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      )}
    </div>
  )
}

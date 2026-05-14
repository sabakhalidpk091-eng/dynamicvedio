

import { createContext, useContext, useState, type ReactNode } from "react"

export type ThemeMode = "white" | "black" | "darkblue"

interface ThemeContextType {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("black")

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

export const themeStyles: Record<ThemeMode, {
  background: string
  foreground: string
  card: string
  cardForeground: string
  border: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  glass: string
  glow: string
}> = {
  white: {
    background: "bg-white",
    foreground: "text-neutral-900",
    card: "bg-neutral-50",
    cardForeground: "text-neutral-900",
    border: "border-neutral-200",
    muted: "bg-neutral-100",
    mutedForeground: "text-neutral-500",
    accent: "bg-neutral-900",
    accentForeground: "text-white",
    glass: "bg-white/70 backdrop-blur-xl",
    glow: "shadow-[0_0_20px_rgba(0,0,0,0.1)]"
  },
  black: {
    background: "bg-neutral-950",
    foreground: "text-white",
    card: "bg-neutral-900",
    cardForeground: "text-white",
    border: "border-neutral-800",
    muted: "bg-neutral-900",
    mutedForeground: "text-neutral-400",
    accent: "bg-white",
    accentForeground: "text-neutral-950",
    glass: "bg-neutral-900/70 backdrop-blur-xl",
    glow: "shadow-[0_0_20px_rgba(255,255,255,0.1)]"
  },
  darkblue: {
    background: "bg-[#0f172a]",
    foreground: "text-white",
    card: "bg-[#1e293b]",
    cardForeground: "text-white",
    border: "border-[#334155]",
    muted: "bg-[#1e3a5f]",
    mutedForeground: "text-slate-300",
    accent: "bg-blue-600",
    accentForeground: "text-white",
    glass: "bg-[#1e293b]/80 backdrop-blur-xl",
    glow: "shadow-[0_0_25px_rgba(37,99,235,0.4)]"
  }
}

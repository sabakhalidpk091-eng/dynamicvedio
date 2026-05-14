

import { motion } from "framer-motion"
import { Sun, Moon, Building2 } from "lucide-react"
import { useTheme, type ThemeMode, themeStyles } from "./theme-context"

const themes: { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: "white", label: "Clean", icon: Sun },
  { mode: "black", label: "Premium", icon: Moon },
  { mode: "darkblue", label: "Corporate", icon: Building2 }
]

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const styles = themeStyles[theme]

  return (
    <div className={`flex items-center gap-1 p-1 rounded-full ${styles.glass} ${styles.border} border`}>
      {themes.map(({ mode, label, icon: Icon }) => (
        <button
          key={mode}
          onClick={() => setTheme(mode)}
          className={`relative flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-200`}
        >
          {theme === mode && (
            <motion.div
              layoutId="theme-indicator"
              className={`absolute inset-0 rounded-full ${styles.accent}`}
              transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
            />
          )}
          <span className={`relative z-10 flex items-center gap-2 ${
            theme === mode ? styles.accentForeground : styles.mutedForeground
          }`}>
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

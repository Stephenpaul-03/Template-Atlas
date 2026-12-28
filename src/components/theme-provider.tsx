import { createContext, useContext, useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react"

import "./theme-transition.css"

type Theme = "dark" | "light"

const storageKey = "portfolio-gallery-theme"
const preference = "(prefers-color-scheme: dark)"
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null)

function readChoice(): Theme | null {
  try {
    const choice = localStorage.getItem(storageKey)
    return choice === "light" || choice === "dark" ? choice : null
  } catch {
    return null
  }
}

function subscribeToDeviceTheme(onChange: () => void) {
  const query = matchMedia(preference)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function getDeviceTheme(): Theme {
  return matchMedia(preference).matches ? "dark" : "light"
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useState(readChoice)
  const deviceTheme = useSyncExternalStore(subscribeToDeviceTheme, getDeviceTheme)
  const theme = choice ?? deviceTheme

  useLayoutEffect(() => {
    const root = document.documentElement
    const switching = !root.classList.contains(theme)
    if (switching) root.classList.add("theme-changing")
    root.style.colorScheme = theme
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.classList.toggle("light", theme === "light")
    const timer = window.setTimeout(() => root.classList.remove("theme-changing"), 320)
    return () => { window.clearTimeout(timer); root.classList.remove("theme-changing") }
  }, [theme])

  useEffect(() => {
    function syncChoice(event: PageTransitionEvent) {
      if (event.persisted) setChoice(readChoice())
    }

    function syncStorage(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setChoice(readChoice())
    }
    window.addEventListener("storage", syncStorage)
    window.addEventListener("pageshow", syncChoice)
    return () => { window.removeEventListener("storage", syncStorage); window.removeEventListener("pageshow", syncChoice) }
  }, [])

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark"
    setChoice(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // The button still works for the current page.
    }
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used within ThemeProvider")
  return context
}

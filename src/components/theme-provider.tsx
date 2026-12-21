import { createContext, useContext, useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react"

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
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.classList.toggle("light", theme === "light")
  }, [theme])

  useEffect(() => {
    function syncChoice(event: PageTransitionEvent) {
      if (event.persisted) setChoice(readChoice())
    }

    window.addEventListener("pageshow", syncChoice)
    return () => window.removeEventListener("pageshow", syncChoice)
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

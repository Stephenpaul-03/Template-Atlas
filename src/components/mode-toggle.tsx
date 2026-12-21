import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"

export function ModeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === "dark" ? "light" : "dark"
  const label = "Switch to " + nextTheme + " mode"
  const Icon = nextTheme === "dark" ? Moon : Sun

  return (
    <Button type="button" variant="outline" size="icon" onClick={toggleTheme} aria-label={label} title={label}>
      <Icon key={theme} className="mode-glyph" aria-hidden="true" />
    </Button>
  )
}

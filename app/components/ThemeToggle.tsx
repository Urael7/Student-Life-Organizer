'use client'

import { Moon, Sun } from 'lucide-react'
import { saveTheme } from '@/lib/api'
import { useTheme } from './ThemeProvider'
import { useUser } from './UserProvider'

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const { user } = useUser()
  const next = theme === 'dark' ? 'light' : 'dark'

  const toggle = () => {
    setTheme(next)
    // The choice already applies on this device, so a failed save is harmless.
    if (user) saveTheme(next).catch(() => {})
  }

  return (
    <button type="button" onClick={toggle} className="btn-icon" aria-label={`Switch to ${next} mode`}>
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )
}

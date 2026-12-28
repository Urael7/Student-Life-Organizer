'use client'

import { Moon, Sun } from 'lucide-react'
import { saveTheme } from '@/lib/api'
import { useTheme } from './ThemeProvider'
import { useUser } from './UserProvider'

export default function ThemeToggleButton() {
  const { theme, setTheme } = useTheme()
  const { user } = useUser()

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    // The choice already applies on this device, so a failed save is harmless.
    if (user) saveTheme(next).catch(() => {})
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white shadow-lg hover:bg-gray-100"
      aria-label="Toggle dark mode"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? <Sun className="h-5 w-5 text-gray-700" /> : <Moon className="h-5 w-5 text-gray-700" />}
    </button>
  )
}

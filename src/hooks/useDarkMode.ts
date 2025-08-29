import { create } from 'zustand'

type DarkModeState = {
  darkMode: boolean
  toggleDarkMode: () => void
  setDarkMode: (val: boolean) => void
}

const getInitialDarkMode = () => {
  const isDark = sessionStorage.getItem('theme') === 'dark'
  if (isDark) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
  return isDark
}

export const useDarkMode = create<DarkModeState>((set) => ({
  darkMode: getInitialDarkMode(),
  toggleDarkMode: () =>
    set((state) => {
      const next = !state.darkMode
      sessionStorage.setItem('theme', next ? 'dark' : 'light')
      if (next) document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
      return { darkMode: next }
    }),
  setDarkMode: (val) =>
    set(() => {
      sessionStorage.setItem('theme', val ? 'dark' : 'light')
      if (val) document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
      return { darkMode: val }
    }),
}))

import { create } from 'zustand'

type DarkModeState = {
  darkMode: boolean
  toggleDarkMode: () => void
  setDarkMode: (val: boolean) => void
}

export const useDarkMode = create<DarkModeState>((set) => ({
  darkMode: sessionStorage.getItem('theme') === 'dark',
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

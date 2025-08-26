import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Site } from '@/components/analytics/AnalyticsConstants'

interface AnalyticsStore {
  selectedSite: string | null
  setSelectedSite: (siteId: string | null) => void

  sites: Array<Site>
  setSites: (sites: Array<Site>) => void
}

export const useAnalyticsStore = create<AnalyticsStore>()(
  persist(
    (set) => ({
      selectedSite: null,
      setSelectedSite: (siteId) => set({ selectedSite: siteId }),

      sites: [],
      setSites: (sites) => set({ sites }),
    }),
    {
      name: 'analytics-store',
      storage: {
        getItem: (key) => JSON.parse(sessionStorage.getItem(key) ?? '{}'),
        setItem: (key, value) =>
          sessionStorage.setItem(key, JSON.stringify(value)),
        removeItem: (key) => sessionStorage.removeItem(key),
      },
    },
  ),
)

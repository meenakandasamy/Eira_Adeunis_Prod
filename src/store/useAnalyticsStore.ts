import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Site } from '@/components/analytics/AnalyticsConstants'
import { getSelectedSiteId } from '@/utils/siteStorage'

/**
 * The zustand store for analytics.
 */
interface AnalyticsStore {
  /**
   * The ID of the currently selected site. Null if no site is selected.
   */
  selectedSite: string | null

  /**
   * Sets the currently selected site.
   * @param siteId The ID of the site to select, or null to deselect.
   */
  setSelectedSite: (siteId: string | null) => void

  /**
   * The list of all sites.
   */
  sites: Array<Site>

  /**
   * Sets the list of all sites.
   * @param sites The new list of sites.
   */
  setSites: (sites: Array<Site>) => void
}

/**
 * Creates and returns the analytics zustand store.
 */
export const useAnalyticsStore = create<AnalyticsStore>()(
  persist(
    (set) => ({
      // The selected site. Uses value from localStorage if available, otherwise null.
      selectedSite: getSelectedSiteId() ? String(getSelectedSiteId()) : null,

      // Sets the currently selected site.
      setSelectedSite: (siteId) => set({ selectedSite: siteId }),

      // The list of all sites.
      sites: [],

      // Sets the list of all sites.
      setSites: (sites) => set({ sites }),
    }),
    {
      // The name of the store.
      name: 'analytics-store',

      // The storage to use.
      storage: {
        // Gets an item from the storage.
        getItem: (key) => JSON.parse(sessionStorage.getItem(key) ?? '{}'),

        // Sets an item in the storage.
        setItem: (key, value) =>
          sessionStorage.setItem(key, JSON.stringify(value)),

        // Removes an item from the storage.
        removeItem: (key) => sessionStorage.removeItem(key),
      },
    },
  ),
)

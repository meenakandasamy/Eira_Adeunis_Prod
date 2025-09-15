import { create } from 'zustand'
import type { Site } from '@/components/analytics/AnalyticsConstants'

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
export const useAnalyticsStore = create<AnalyticsStore>((set) => ({
  // Initialize from localStorage (if available)
  selectedSite: localStorage.getItem('selectedSiteId'),

  // Sets the currently selected site and saves to localStorage
  setSelectedSite: (siteId) => {
    if (siteId) {
      localStorage.setItem('selectedSiteId', siteId)
    } else {
      localStorage.removeItem('selectedSiteId')
    }
    set({ selectedSite: siteId })
  },

  // The list of all sites.
  sites: [],

  // Sets the list of all sites.
  setSites: (sites) => set({ sites }),
}))

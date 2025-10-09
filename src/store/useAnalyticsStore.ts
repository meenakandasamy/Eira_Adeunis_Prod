import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { DateRange } from 'react-day-picker'
import type {
  EquipmentMaps,
  Site,
} from '@/components/analytics/AnalyticsConstants'
import {
  CHART_TYPE,
  RANGE_TYPE,
} from '@/components/analytics/AnalyticsConstants'

/**
 * Interface for the analytics store.
 */
interface AnalyticsStore {
  /**
   * The currently selected site, or null if no site is selected.
   */
  selectedSite: string | null

  /**
   * Sets the currently selected site.
   * @param {string | null} siteId - The ID of the site to select, or null to deselect.
   */
  setSelectedSite: (siteId: string | null) => void

  /**
   * An array of all the sites.
   */
  sites: Array<Site>

  /**
   * Sets the array of all the sites.
   * @param {Array<Site>} sites - The array of sites to set.
   */
  setSites: (sites: Array<Site>) => void

  /**
   * The currently selected metric, or null if no metric is selected.
   */
  selectedMetric: string

  /**
   * Sets the currently selected metric.
   * @param {string} metric - The metric to select, or null to deselect.
   */
  setSelectedMetric: (metric: string) => void

  /**
   * An array of the IDs of the currently selected equipment.
   */
  selectedEquipments: Array<string>

  /**
   * Sets the array of the IDs of the currently selected equipment.
   * @param {Array<string>} equipments - The array of equipment IDs to set.
   */
  setSelectedEquipments: (equipments: Array<string>) => void

  /**
   * An object mapping equipment categories to their corresponding parameters.
   */
  equipMaps: EquipmentMaps

  /**
   * Sets the object mapping equipment categories to their corresponding parameters.
   * @param {Record<string, Array<string>>} equipMaps - The object mapping equipment categories to their corresponding parameters.
   */
  setEquipMaps: (equipMaps: EquipmentMaps) => void

  /**
   * An array of the IDs of the currently selected parameters.
   */
  selectedParams: Array<string>

  /**
   * Sets the array of the IDs of the currently selected parameters.
   * @param {Array<string>} params - The array of parameter IDs to set.
   */
  setSelectedParams: (params: Array<string>) => void

  /**
   * The type of the chart to display.
   */
  chartType: CHART_TYPE

  /**
   * Sets the type of the chart to display.
   * @param {CHART_TYPE} chartType - The type of the chart to set.
   */
  setChartType: (chartType: CHART_TYPE) => void

  /**
   * The type of the date range to display.
   */
  rangeType: RANGE_TYPE

  /**
   * Sets the type of the date range to display.
   * @param {RANGE_TYPE} rangeType - The type of the date range to set.
   */
  setRangeType: (rangeType: RANGE_TYPE) => void

  /**
   * The currently selected date range.
   */
  dateRange: DateRange

  /**
   * Sets the currently selected date range.
   * @param {DateRange} dateRange - The date range to set.
   */
  setDateRange: (dateRange: DateRange) => void

  /**
   * The currently active tab.
   */
  activeTab: string

  /**
   * Sets the currently active tab.
   * @param {string} tab - The tab to set as active.
   */
  setActiveTab: (tab: string) => void

  /**
   * Resets the analytics store to its initial state.
   */
  resetStore: () => void
}

/**
 * Creates a persisted store for analytics data.
 * @returns {AnalyticsStore} The analytics store.
 */
export const useAnalyticsStore = create<AnalyticsStore>()(
  // initalize the devtools
  devtools(
    // initalize the persist
    persist(
      /**
       * The persist function for the analytics store.
       * @param {AnalyticsStoreSet} set The set function for the analytics store.
       * @returns {AnalyticsStoreGet} The get function for the analytics store.
       */
      (set, get) => ({
        /**
         * The currently selected site ID.
         */
        selectedSite: null,

        /**
         * Sets the currently selected site ID.
         * @param {string} siteId The site ID to set.
         */
        setSelectedSite: (siteId) => set({ selectedSite: siteId }),

        /**
         * The currently available sites.
         */
        sites: [],

        /**
         * Sets the currently available sites.
         * @param {Array<Site>} sites The sites to set.
         */
        setSites: (sites) => set({ sites }),

        /**
         * The currently selected metric.
         */
        selectedMetric: 'daily_generation',

        /**
         * Sets the currently selected metric.
         * @param {string} metric The metric to set.
         */
        setSelectedMetric: (metric) => set({ selectedMetric: metric }),

        /**
         * The currently selected equipment.
         */
        selectedEquipments: [],

        /**
         * Sets the currently selected equipment.
         * @param {Array<string>} equipments The equipment to set.
         */
        setSelectedEquipments: (equipments) =>
          set({ selectedEquipments: equipments }),

        /**
         * An object mapping equipment categories to their corresponding parameters.
         */
        equipMaps: {
          categoryToParamsMap: {},
          catgoryAndEquipmap: {},
          dataloggerIdToequipMap: {},
          dataloggerIdToParamsMap: {},
        },

        /**
         * Sets the object mapping equipment categories to their corresponding parameters.
         * @param {Record<string, Array<string>>} equipMaps The object mapping equipment categories to their corresponding parameters.
         */
        setEquipMaps: (equipMaps) => set({ equipMaps }),

        /**
         * The currently selected parameters.
         */
        selectedParams: [],

        /**
         * Sets the currently selected parameters.
         * @param {Array<string>} params The parameters to set.
         */
        setSelectedParams: (params) => set({ selectedParams: params }),

        /**
         * The type of the chart to display.
         */
        chartType: CHART_TYPE.BAR,

        /**
         * Sets the type of the chart to display.
         * @param {CHART_TYPE} chartType The type of the chart to set.
         */
        setChartType: (chartType) => set({ chartType }),

        /**
         * The type of the date range to display.
         */
        rangeType: RANGE_TYPE.DAILY,

        /**
         * Sets the type of the date range to display.
         * @param {RANGE_TYPE} rangeType The type of the date range to set.
         */
        setRangeType: (rangeType) => set({ rangeType }),

        /**
         * The currently selected date range.
         */
        dateRange: {
          from: new Date(),
          to: new Date(),
        },

        /**
         * Sets the currently selected date range.
         * @param {DateRange} dateRange The date range to set.
         */
        setDateRange: (dateRange) => set({ dateRange }),

        /**
         * The currently active tab.
         */
        activeTab: 'metrics',

        /**
         * Sets the currently active tab.
         * @param {string} tab The tab to set as active.
         */
        setActiveTab: (tab) => set({ activeTab: tab }),

        /**
         * Resets the analytics store to its initial state.
         * @returns {void}
         */
        resetStore: () => {
          const { selectedSite, sites } = get()

          const resetState: Partial<AnalyticsStore> = {
            selectedSite,
            sites,
            selectedMetric: 'daily_generation',
            selectedEquipments: [],
            equipMaps: {
              categoryToParamsMap: {},
              catgoryAndEquipmap: {},
              dataloggerIdToequipMap: {},
              dataloggerIdToParamsMap: {},
            },
            selectedParams: [],
            chartType: CHART_TYPE.BAR,
            rangeType: RANGE_TYPE.DAILY,
            dateRange: {
              from: new Date(),
              to: new Date(),
            },
            activeTab: 'metrics',
          }

          set(resetState as AnalyticsStore)
        },
      }),
      {
        name: 'analytics-store',
        storage: {
          getItem: (key) => JSON.parse(sessionStorage.getItem(key) ?? '{}'),
          setItem: (key, value) =>
            sessionStorage.setItem(key, JSON.stringify(value)),
          removeItem: (key) => sessionStorage.removeItem(key),
        },
        merge: (persistedState, currentState) => {
          const state = {
            ...currentState,
            ...(persistedState as AnalyticsStore),
          }

          state.dateRange = {
            from: state.dateRange.from
              ? new Date(state.dateRange.from)
              : undefined,
            to: state.dateRange.to ? new Date(state.dateRange.to) : undefined,
          }

          return state
        },
      },
    ),
  ),
)

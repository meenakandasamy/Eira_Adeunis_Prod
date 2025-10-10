import { format, isValid, parseISO } from 'date-fns'
import type { BarSeriesOption, LineSeriesOption } from 'echarts'
import type { CHART_TYPE } from '../analytics/AnalyticsConstants'

export interface SeriesConfigItem {
  key: string
  name: string
  yAxisIndex?: number
  type?: CHART_TYPE
  isAreaChart?: boolean
  color?: string
}

type SeriesOption = LineSeriesOption | BarSeriesOption

/**
 * Creates a series option for echarts based on the provided parameters.
 *
 * @param {string} name - The name of the series.
 * @param {'line' | 'bar' | 'bar_race'} type - The type of the series, either 'line' or 'bar'.
 * @param {number} yAxisIndex - The index of the yAxis in the echarts options.
 * @param {any[]} data - An array of data values for the series.
 * @param {boolean} [isAreaChart] - Optional. Indicates if the series should be an area chart.
 * @param {string} [color] - Optional. The color for the series line or items.
 * @returns {SeriesOption} The configured series option.
 */
function createSeriesOption({
  name,
  type,
  yAxisIndex,
  data,
  isAreaChart,
  color,
}: {
  name: string
  type: 'line' | 'bar'
  yAxisIndex: number
  data: Array<any>
  isAreaChart?: boolean
  color?: string
}): SeriesOption {
  const base: SeriesOption = {
    name,
    type,
    yAxisIndex,
    data,
    ...(type === 'line' && { smooth: true }),
    ...(type === 'line' && isAreaChart && { areaStyle: {} }),
    ...(color && {
      ...(type === 'line'
        ? { lineStyle: { color }, itemStyle: { color } }
        : { itemStyle: { color } }),
    }),
  }

  return base
}

export function formatTimestampForChart(ts: string | number): string {
  const date = typeof ts === 'string' ? parseISO(ts) : new Date(ts)

  if (!isValid(date)) return String(ts)

  const isStartOfDay = date.getHours() === 0 && date.getMinutes() === 0

  return isStartOfDay ? format(date, 'dd-MM-yyyy HH:mm') : format(date, 'HH:mm')
}

/**
 * Generates an array of echarts series options based on the given data and
 * series config.
 *
 * If `groupByKey` is provided, the function will group the data by the given
 * key and create a separate series for each group. Otherwise, the function
 * will create a single series for all data.
 *
 * If `useAxisMap` is true, the function will filter the series config by the
 * provided axis map. If `selectedParams` is provided, the function will also
 * filter the series config by the selected parameters.
 *
 * The function returns an array of echarts series options.
 *
 * @param {Array<Record<string, any>>} data The data to generate the series from.
 * @param {Array<SeriesConfigItem>} seriesConfig The series config items.
 * @param {string} [groupByKey] The key to group the data by.
 * @param {boolean} [allowParamsLabels] Whether to allow parameter labels in the series names.
 * @param {string} [timestampKey] The key for the timestamp in the data.
 * @param {boolean} [useAxisMap] Whether to use the axis map for filtering.
 * @param {Record<string, Array<string>>} [axisMap] The axis map.
 * @param {Array<string>} [selectedParams] The selected parameters to filter by.
 * @param {boolean} [isTimeSeries] Whether the data is a time series.
 * @returns {Array<SeriesOption>} The generated series options.
 */
export function generateSeriesData({
  data,
  seriesConfig,
  groupByKey,
  allowParamsLabels = true,
  timestampKey,
  useAxisMap = false,
  axisMap,
  selectedParams,
  isTimeSeries,
}: {
  data: Array<Record<string, any>>
  seriesConfig: Array<SeriesConfigItem>
  groupByKey?: string
  allowParamsLabels?: boolean
  timestampKey?: string
  useAxisMap?: boolean
  axisMap?: Record<string, Array<string>> | null
  selectedParams?: Array<string>
  isTimeSeries?: boolean
}): Array<SeriesOption> {
  // Helper: match selectedParams entry with category and key
  const matchesSelectedParam = (category: string, key: string) => {
    if (!selectedParams || selectedParams.length === 0) return true

    return selectedParams.some((param) => {
      const [selectedCategory, selectedKey] = param
        .split('|')
        .map((s) => s.trim().toLowerCase())
      const normCategory = category.toLowerCase()

      const categoryMatches =
        (selectedCategory === 'inverters' &&
          normCategory.includes('inverter')) ||
        (selectedCategory === 'meters' && normCategory.includes('meter')) ||
        selectedCategory === normCategory

      return categoryMatches && selectedKey.split(' (')[0] === key.toLowerCase()
    })
  }

  // Case 1: flat data (no groupByKey), no selectedParams filtering
  if (!groupByKey) {
    return seriesConfig.map((config) =>
      createSeriesOption({
        name: config.name,
        type: config.type ?? ('line' as any),
        yAxisIndex: config.yAxisIndex ?? 0,
        data: data.map((item) => {
          let value: string | null = Number(item[config.key]).toFixed(2) || null
          if (isNaN(+value!) && value !== null) value = null
          const timestamp = item[timestampKey!]
          return isTimeSeries
            ? {
                name: formatTimestampForChart(timestamp),
                value: [timestamp, value],
              }
            : value
        }),
        isAreaChart: config.isAreaChart,
        color: config.color,
      }),
    )
  }

  // Case 2: grouped data
  if (!timestampKey) {
    console.error('timestampKey is required when groupByKey is provided')
    return []
  }

  const allTimestamps = Array.from(
    new Set(data.map((item) => item[timestampKey])),
  ).sort()

  const grouped = new Map<string, Map<any, Record<string, any>>>()

  for (const item of data) {
    const group = item[groupByKey]
    const ts = item[timestampKey]
    if (!grouped.has(group)) grouped.set(group, new Map())
    grouped.get(group)!.set(ts, item)
  }

  const result: Array<SeriesOption> = []

  for (const [group, timeMap] of grouped.entries()) {
    const sampleItem = Array.from(timeMap.values())[0]
    const equipmentCategory = sampleItem['equipmentCategory'] ?? ''

    // check if axisMap exists and is not null
    if (useAxisMap && !axisMap && axisMap !== null) {
      console.error('axisMap is required when useAxisMap is true')
      return []
    }

    // skip if group has no data in axisMap
    if (useAxisMap && !axisMap?.[group]) {
      continue
    }

    const allowedKeys = useAxisMap
      ? axisMap?.[group].map((label) => label.split(' (')[0])
      : null

    for (const config of seriesConfig) {
      // Apply axisMap filtering if enabled
      if (useAxisMap && (!allowedKeys || !allowedKeys.includes(config.key))) {
        continue
      }
      //  Apply selectedParams filtering (only in grouped case)
      if (!matchesSelectedParam(equipmentCategory, config.key)) {
        continue
      }

      const seriesData = allTimestamps.map((ts) => {
        const item = timeMap.get(ts)
        let value = item ? Number(item[config.key]).toFixed(2) : null
        if (isNaN(+value!) && value !== null) value = null
        return isTimeSeries
          ? {
              name: formatTimestampForChart(ts),
              value: [ts, value],
            }
          : value
      })

      result.push(
        createSeriesOption({
          name: `${group} ${allowParamsLabels ? '- ' + config.name : ''}`,
          type: config.type ?? ('line' as any),
          yAxisIndex: config.yAxisIndex ?? 0,
          data: seriesData,
          isAreaChart: config.isAreaChart,
          color: config.color,
        }),
      )
    }
  }

  const sortedResult = result.sort((a, b) => {
    const [groupA, paramA] = extractGroupAndParam(a.name as string)
    const [groupB, paramB] = extractGroupAndParam(b.name as string)

    const groupCompare = naturalSort(groupA, groupB)
    if (groupCompare !== 0) return groupCompare

    return naturalSort(paramA, paramB)
  })

  return sortedResult
}

/**
 * Helper: Natural sort for alphanumeric strings
 * @param {string} a - string to compare
 * @param {string} b - string to compare
 * @returns {number} the result of the comparison
 */
const naturalSort = (a: string, b: string): number => {
  // Compare strings using localeCompare with numeric sensitivity
  // This will sort strings naturally (i.e. 1.0 before 1.00)
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
  // Note: setting numeric to true will also sort numbers naturally
  // Setting sensitivity to 'base' will sort strings in base manner (i.e. ignoring case and diacritics)
}

/**
 * Helper: Extract group and param safely (tolerate missing space/dash/underscore)
 * @param {string} name - name to extract group and param from
 * @returns {[string, string]} - group and param extracted from the name
 */
const extractGroupAndParam = (name: string): [string, string] => {
  /* Split the name into group and param using the following rules:
   - If the name contains a " - ", "-", "_", etc. then split the name at the first occurrence of one of these characters
   - If the name does not contain any of the above characters, then try splitting at the first numeric boundary
   - If the name does not contain any numeric boundary, then return the name as the group and an empty string as the param
   */
  const parts = name.split(/\s*[-_]\s*/) // split on " - ", "-", "_", etc.
  if (parts.length === 2) {
    return [parts[0].trim(), parts[1].trim()]
  } else {
    // fallback: try splitting at first numeric boundary
    const match = name.match(/^(.+?)(\d.*)$/)
    if (match) {
      return [match[1].trim(), match[2].trim()]
    }
    return [name.trim(), '']
  }
}

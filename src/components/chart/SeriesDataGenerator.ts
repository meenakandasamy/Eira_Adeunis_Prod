import type { BarSeriesOption, LineSeriesOption } from 'echarts'

export interface SeriesConfigItem {
  key: string
  name: string
  yAxisIndex?: number
  type?: 'line' | 'bar'
  isAreaChart?: boolean
  color?: string
}

type SeriesOption = LineSeriesOption | BarSeriesOption

/**
 * Creates a series option for echarts based on the provided parameters.
 *
 * @param {string} name - The name of the series.
 * @param {'line' | 'bar'} type - The type of the series, either 'line' or 'bar'.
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

/**
 * Generates an array of series data based on the given data and series config.
 *
 * Each item in the series config should have the following properties:
 * - `key`: the key in the data objects whose value should be used as the series data.
 * - `name`: the name of the series.
 * - `yAxisIndex`: optional, defaults to 0, the index of the yAxis in the echarts options.
 * - `type`: optional, defaults to 'line', the type of the series.
 * - `isAreaChart`: optional, defaults to false, whether the series is an area chart.
 *
 * The function returns an array of series options, one for each item in the series config.
 * Each series option is either a `LineSeriesOption` or `BarSeriesOption`.
 * The `data` property of each series option is set to an array of values from the data objects,
 * where each value is the value of the `key` property in the corresponding data object.
 * The `name` property of each series option is set to the `name` property of the corresponding series config item.
 * The `yAxisIndex` property of each series option is set to the `yAxisIndex` property of the corresponding series config item.
 * The `type` property of each series option is set to the `type` property of the corresponding series config item.
 */
export function generateSeriesData({
  data,
  seriesConfig,
  groupByKey,
  timestampKey,
}: {
  data: Array<Record<string, any>>
  seriesConfig: Array<SeriesConfigItem>
  groupByKey?: string
  timestampKey?: string
}): Array<SeriesOption> {
  // If no groupByKey, return seriesConfig
  if (!groupByKey) {
    return seriesConfig.map((config) =>
      createSeriesOption({
        name: config.name,
        type: config.type ?? 'line',
        yAxisIndex: config.yAxisIndex ?? 0,
        data: data.map((item) => item[config.key]),
        isAreaChart: config.isAreaChart,
        color: config.color,
      }),
    )
  }

  if (!timestampKey) {
    console.error('timestampKey is required when groupByKey is provided')
    return []
  }

  const allTimestamps = Array.from(
    new Set(data.map((item) => item[timestampKey])),
  )
  allTimestamps.sort()

  const grouped = new Map<string, Map<any, Record<string, any>>>()

  for (const item of data) {
    const group = item[groupByKey]
    const ts = item[timestampKey]
    if (!grouped.has(group)) grouped.set(group, new Map())
    grouped.get(group)!.set(ts, item)
  }

  const result: Array<SeriesOption> = []

  for (const [group, timeMap] of grouped.entries()) {
    for (const config of seriesConfig) {
      const seriesData = allTimestamps.map((ts) =>
        timeMap.has(ts) ? timeMap.get(ts)![config.key] : null,
      )

      result.push(
        createSeriesOption({
          name: `${group} - ${config.name}`,
          type: config.type ?? 'line',
          yAxisIndex: config.yAxisIndex ?? 0,
          data: seriesData,
          isAreaChart: config.isAreaChart,
          color: config.color,
        }),
      )
    }
  }

  return result
}

import type { BarSeriesOption, LineSeriesOption } from 'echarts'

export interface SeriesConfigItem {
  key: string
  name: string
  yAxisIndex?: number
  type?: 'line' | 'bar'
  isAreaChart?: boolean
}

type SeriesOption = LineSeriesOption | BarSeriesOption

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
}: {
  data: Array<Record<string, any>>
  seriesConfig: Array<SeriesConfigItem>
  groupByKey?: string
}): Array<SeriesOption> {
  // If no groupByKey, return seriesConfig
  if (!groupByKey) {
    return seriesConfig.map(
      ({ key, name, yAxisIndex = 0, type = 'line', isAreaChart }) => {
        const series: SeriesOption = {
          name,
          type,
          yAxisIndex,
          data: data.map((item) => item[key]),
          ...(type === 'line' ? { smooth: true } : {}),
          ...(type === 'line' && isAreaChart ? { areaStyle: {} } : {}),
        } as SeriesOption
        return series
      },
    )
  }

  // Group data by groupByKey
  const grouped: Record<string, Array<Record<string, any>>> = {}
  data.forEach((item) => {
    const group = item[groupByKey]
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!grouped[group]) grouped[group] = []
    grouped[group].push(item)
  })

  const result: Array<SeriesOption> = []
  for (const [group, groupItems] of Object.entries(grouped)) {
    for (const {
      key,
      name,
      yAxisIndex = 0,
      type = 'line',
      isAreaChart,
    } of seriesConfig) {
      result.push({
        name: `${group} - ${name}`,
        type,
        yAxisIndex,
        data: groupItems.map((item) => item[key]),
        ...(type === 'line' ? { smooth: true } : {}),
        ...(type === 'line' && isAreaChart ? { areaStyle: {} } : {}),
      } as SeriesOption)
    }
  }

  return result
}

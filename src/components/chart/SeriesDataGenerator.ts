import type { BarSeriesOption, LineSeriesOption } from 'echarts'

export interface SeriesConfigItem {
  key: string
  name: string
  yAxisIndex?: number
  type?: 'line' | 'bar'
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
}: {
  data: Array<Record<string, any>>
  seriesConfig: Array<SeriesConfigItem>
}): Array<SeriesOption> {
  return seriesConfig.map(({ key, name, yAxisIndex = 0, type = 'line' }) => {
    if (type === 'line') {
      return {
        name,
        type: 'line',
        yAxisIndex,
        smooth: true,
        data: data.map((item) => item[key]),
      } as LineSeriesOption
    }
    return {
      name,
      type: 'bar',
      yAxisIndex,
      data: data.map((item) => item[key]),
    } as BarSeriesOption
  })
}

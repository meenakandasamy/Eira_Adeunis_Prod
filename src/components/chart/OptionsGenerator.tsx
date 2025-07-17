import { renderToString } from "react-dom/server";
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { DataViewTable } from './DataViewTable';
import { generateSeriesData } from './SeriesDataGenerator'
import type { SeriesConfigItem } from './SeriesDataGenerator'
import type {
  EChartsOption,
  SeriesOption as EChartsSeriesOption,
} from 'echarts'


interface OptionsGeneratorProps {
  series: Array<EChartsSeriesOption>
  xAxisData: Array<any>
  xRotate: number | undefined
  chartType: 'line' | 'bar'
  xAxisName?: string
  yAxisNames?: Array<string>
  title?: string
}

/**
 * Generates an echarts options object for a chart based on the given props.
 *
 * Props:
 * - `series`: An array of echarts series objects.
 * - `xAxisData`: An array of values for the x-axis.
 * - `xAxisName`: Optional. The name of the x-axis.
 * - `yAxisNames`: Optional. An array of names for the y-axes.
 * - `title`: Optional. The title of the chart.
 *
 * The function returns an echarts options object.
 */
function generateOptions({
  series,
  xAxisData,
  xRotate = 0,
  xAxisName = '',
  yAxisNames = [],
  title = '',
}: OptionsGeneratorProps): EChartsOption {


  return {
    title: { text: title },
    tooltip: {
      trigger: 'axis',
      renderMode: 'html',
      enterable: true,
      confine: true,
      extraCssText: 'max-height: 200px; overflow-y: auto;',
      position: function (point, _params, _dom, _rect, size) {
        // point: mouse position
        const tooltipWidth = size.contentSize[0];
        const tooltipHeight = size.contentSize[1];
        const [x, y] = point;

        // Offset it a bit from the cursor to avoid jitter
        let left = x + 10;
        let top = y - tooltipHeight / 2;

        // Clamp within viewport
        const docWidth = document.body.clientWidth;
        const docHeight = document.body.clientHeight;

        if (left + tooltipWidth > docWidth) {
          left = docWidth - tooltipWidth - 10;
        }
        if (top + tooltipHeight > docHeight) {
          top = docHeight - tooltipHeight - 10;
        }
        if (top < 0) top = 10;

        return [left, top];
      },
    },
    legend: {
      type: 'scroll',
      orient: 'horizontal',
      height: 40,
      width: 460,
      itemGap: 10,
      pageIconSize: 12,
      pageTextStyle: {
        color: '#999',
      },
      data: series.map((s) => s.name).filter((n): n is string => !!n),
    },
    xAxis: {
      type: 'category',
      data: xAxisData,
      name: xAxisName,
      nameLocation: 'middle',
      nameGap: 35,
      axisLabel: {
        rotate: xRotate,
        formatter: (val: string) =>
          val.length > 10 ? val.slice(0, 10) + '...' : val,
      },
      axisLine: {
        onZero: false,
      },
      axisTick: {
        alignWithLabel: true,
      },
    },
    yAxis:
      yAxisNames.length > 1
        ? yAxisNames.map((name, _i) => ({
          type: 'value',
          name,
          min: 0,
        }))
        : [{ type: 'value', name: yAxisNames[0] || '' }],
    series: series.map((s) => ({
      ...s,
      showSymbol: false,
    })),
    dataZoom: [
      {
        type: 'slider',
        show: true,
        xAxisIndex: 0,
        start: 0,
        end: 100,
      },
      {
        type: 'inside',
        xAxisIndex: 0,
        start: 0,
        end: 100,
      },
    ],
    grid: {
      top: 80,
      containLabel: true,
    },
    toolbox: {
      feature: {
        dataZoom: { yAxisIndex: 'none', },
        dataView: {
          readOnly: false, optionToContent: (opt) => {
            return renderToString(<DataViewTable option={opt as EChartsOption} />);
          },
        },
        saveAsImage: {},
        myExportExcel: {
          show: true,
          title: 'Export to Excel',
          icon: 'path://M10 1v2h4V1h2v2h4V1h2v6H8V1h2zm-1 8h18v13H9V9zm2 2v9h14v-9H11z',
          onclick: async function (chart: any) {
            const opt = chart.getOption()
            const xData = opt.xAxis?.[0]?.data || []
            const seriesData = opt.series || []

            const workbook = new ExcelJS.Workbook()
            const sheet = workbook.addWorksheet('Chart Data')

            // Header row
            const header = ['Time', ...seriesData.map((s: any) => s.name)]
            sheet.addRow(header)

            // Data rows
            for (let i = 0; i < xData.length; i++) {
              const row = [xData[i]]
              seriesData.forEach((s: any) => {
                row.push(s.data?.[i] ?? '')
              })
              sheet.addRow(row)
            }

            const buffer = await workbook.xlsx.writeBuffer()

            const titleText = opt.title?.[0]?.text || 'data'
            const locale = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
            const filename = `${titleText}-${locale}.xlsx`

            saveAs(new Blob([buffer]), filename)
          }
        },
      },
      right: 10,
    },

    aria: {
      enabled: true,
    },
    visualMap: undefined,
  }
}

interface YAxisConfigItem {
  name: string
  index?: number
}

export interface FinalOptionsProps {
  data: Array<Record<string, any>>
  seriesConfig: Array<SeriesConfigItem>
  xAxisKey: string
  title?: string
  xAxisName?: string
  xRotate?: number
  yAxis?: Array<YAxisConfigItem>
  chartType?: 'line' | 'bar'
  showOnlyTimeOnXAxis?: boolean
  groupByKey?: string;
}

/**
 * Generates the final echarts options for a chart based on the given data and
 * series config.
 *
 * The function takes in the following props:
 * - `data`: The data to be used in the chart.
 * - `seriesConfig`: An array of objects, each containing the following properties:
 *   - `key`: The key in the data objects whose value should be used as the series data.
 *   - `name`: The name of the series.
 *   - `yAxisIndex`: Optional, defaults to 0, the index of the yAxis in the echarts options.
 *   - `type`: Optional, defaults to 'line', the type of the series.
 * - `xAxisKey`: The key in the data objects whose value should be used as the x-axis data.
 * - `title`: Optional, defaults to an empty string, the title of the chart.
 * - `xAxisName`: Optional, defaults to an empty string, the name of the x-axis.
 * - `yAxis`: Optional, defaults to an empty array, an array of objects with the following
 *   properties:
 *   - `name`: The name of the yAxis.
 *   - `index`: Optional, defaults to 0, the index of the yAxis in the echarts options.
 * - `chartType`: Optional, defaults to 'line', the type of the chart.
 * - `showOnlyTimeOnXAxis`: Optional, defaults to false, whether to show only the time on the x-axis.
 * - `groupByKey`: Optional, defaults to null, the key to group the data by.
 *
 * The function returns an `EChartsOption` object.
 */
export function generateFinalOptions({
  data,
  seriesConfig,
  xAxisKey,
  title = '',
  xAxisName = '',
  xRotate,
  yAxis = [],
  chartType = 'line',
  showOnlyTimeOnXAxis = false,
  groupByKey
}: FinalOptionsProps): EChartsOption {

  const xAxisData = showOnlyTimeOnXAxis
    ? data.map((item) => {
      const val = item[xAxisKey];
      const date = new Date(val);
      return date.toTimeString().slice(0, 5);
    })
    : Array.from(new Set(data.map((item) => item[xAxisKey])));

  const series = generateSeriesData({ data, seriesConfig, groupByKey })

  return generateOptions({
    series,
    xAxisData,
    title,
    xAxisName,
    xRotate,
    chartType,
    yAxisNames: yAxis.map((y) => y.name),
  })
}

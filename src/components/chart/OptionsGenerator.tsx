import { renderToString } from "react-dom/server";
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { format } from "date-fns";
import Swal from 'sweetalert2';
import { METRIC_TYPE } from "../analytics/AnalyticsConstants";
import { DataViewTable } from './DataViewTable';
import { formatTimestampForChart, generateSeriesData } from './SeriesDataGenerator'
import type { SeriesConfigItem } from './SeriesDataGenerator'
import type {
  EChartsOption,
  SeriesOption as EChartsSeriesOption,
  SeriesOption,
} from 'echarts'

/**
 * Shows a Swal popup containing the deemed generation formula
 * and definitions for related terms.
 *
 * @function
 * @returns {void}
 */

import 'sweetalert2/dist/sweetalert2.min.css';

function getResponsiveTitleFontSize(): number {
  if (typeof window === 'undefined') return 16 // default for SSR or unknown env

  const width = window.innerWidth;

  if (width < 480) return 12;       // Small mobile devices
  if (width < 768) return 14;       // Tablets or large phones
  return 16;                        // Desktop
}

interface OptionsGeneratorProps {
  metric: METRIC_TYPE
  siteName: string
  series: Array<EChartsSeriesOption>
  xAxisData: Array<any>
  originalDateTimeList: Array<any>
  xRotate: number | undefined
  xAxisName?: string
  yAxisNames?: Array<string>
  title?: string
  stacked?: boolean
  isTimeSeries?: boolean
  showSymbol?: boolean
  bottomPad?: number
  mode?: boolean
}

/**
 * Shows a Swal popup containing the deemed generation formula
 * and definitions for related terms.
 *
 * The popup shows the formula for potential and deemed generation,
 * an explanation for the formula, and definitions for expected PR,
 * set point, and deemed generation.
 */

const showDeemedGenerationFormula = () => {
  Swal.fire({
    html: `
      <div class="text-gray-800 dark:text-gray-100 font-semibold text-2xl leading-tight p-2">
        Deemed Generation Formula
      </div>

      <div class="text-sm text-gray-700 dark:text-gray-200 leading-relaxed text-left font-inter">

        <!-- Formula -->
        <section class="mb-3">
          <div class="font-medium text-gray-800 dark:text-gray-100 mb-1">Formula</div>
         <pre class="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-2.5 text-[13px] font-mono text-gray-800 dark:text-gray-100 whitespace-pre-wrap text-left">
<code>
Potential Generation = (Insolation (kWh/m²) × DC Capacity × Expected PR)

If (Set Point < 100%)
  Deemed Generation = Potential Generation − Energy Generation
Else
  Deemed Generation = 0
</code>
          </pre>
        </section>

        <!-- Explanation -->
        <section class="mb-3">
          <div class="font-medium text-gray-800 dark:text-gray-100 mb-1">Explanation</div>
          <div class="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-2 text-[13px]">
            This formula estimates the <b>theoretical energy generation</b> under unconstrained conditions. 
            When <b>Set Point</b> is below 100%, the difference between potential and actual generation 
            is reported as <b>Deemed Generation</b>.
          </div>
        </section>

        <!-- Definitions -->
        <section>
          <div class="font-medium text-gray-800 dark:text-gray-100 mb-1">Definitions</div>
          <ul class="list-disc list-inside space-y-1 text-[13px]">
            <li><b>Expected PR (Performance Ratio):</b> Forecasted system efficiency, typically derived from <i>PVsyst</i>.</li>
            <li><b>Set Point:</b> Percentage of inverter capacity available after curtailment.</li>
            <li><b>Deemed Generation:</b> Energy lost due to curtailment, used for performance analysis.</li>
          </ul>
        </section>

      </div>
    `,
    background: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
    color: document.documentElement.classList.contains('dark') ? '#e5e7eb' : '#1f2937',
    width: 650,
    showCloseButton: true,
    showConfirmButton: false,
    buttonsStyling: true,
    padding: '1.25em 1.5em',
    backdrop: 'rgba(0,0,0,0.45)',
    customClass: {
      popup: 'rounded-lg shadow-lg border border-gray-200 dark:border-gray-700'
    },
  });
};

/**
 * Generates an echarts options object for a chart based on the given props.
 *
 * Props:
 * - `metric`: The metric type for the chart.
 * - `series`: An array of echarts series objects.
 * - `xAxisData`: An array of values for the x-axis.
 * - `originalDateTimeList`: An array of original datetime values.
 * - `xAxisName`: Optional. The name of the x-axis.
 * - `yAxisNames`: Optional. An array of names for the y-axes.
 * - `title`: Optional. The title of the chart.
 * - `stacked`: Optional. Whether to stack the series.
 * - `isTimeSeries`: Optional. Whether the chart is a time series chart.
 * - `showSymbol`: Optional. Whether to show the symbol on the chart.
 * - `bottomPad`: Optional. The padding at the bottom of the chart.
 * -  `mode`: Optional. The theme mode of application
 *
 * The function returns an echarts options object.
 */
function generateOptions({
  metric,
  siteName,
  series,
  xAxisData,
  xRotate = 0,
  xAxisName = '',
  yAxisNames = [],
  title = '',
  stacked = false,
  isTimeSeries = false,
  showSymbol = false,
  // bottomPad = 140,
  mode
}: OptionsGeneratorProps): EChartsOption {

  const gridBottom = 10;

  return {
    title: {
      text: title, textStyle: { fontSize: getResponsiveTitleFontSize() },
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      enterable: true,
      confine: true,
      extraCssText: `
    max-height: 400px;
    overflow-y: hidden;
    padding: 0;
    background: #fff;
    border: 1px solid #ccc;
  `,
      position: "top",
      align: "center",
      formatter: (params: any) => {
        if (!params || params.length === 0) return '';
        let total = 0;

        const formatValue = (num: number | string): string => {
          const n = Number(num);
          if (isNaN(n)) return '0.00';
          if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(2) + 'B';
          if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + 'M';
          if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(2) + 'k';
          return n.toFixed(2);
        };

        const rows = params.map((item: any) => {
          const val = isTimeSeries ? item.value[1] ?? '0.00' : isNaN(item.value) ? '0.00' : item.value;
          total += Number(val);
          return `<div>${item.marker} ${item.seriesName}: ${formatValue(val)}</div>`;
        });

        if (stacked) {
          rows.push(`<div style="font-weight:bold; border-top:1px solid #eee; margin-top:5px; padding-top:5px;">Total: ${formatValue(total)}</div>`);
        }

        const rawTime = params[0]?.axisValueLabel ?? params[0]?.value?.[0];
        const dateTimeRegex = /^\d{2}-\d{2}-\d{4}( \d{2}:\d{2})?$/;

        let formattedTime: string;

        if (typeof rawTime === 'string' && !dateTimeRegex.test(rawTime)) {
          formattedTime = rawTime;
        } else {
          const dateObj = new Date(rawTime);
          formattedTime = !isNaN(dateObj.getTime())
            ? format(dateObj, isTimeSeries ? 'dd-MM-yyyy HH:mm' : 'dd-MM-yyyy')
            : rawTime;
        }

        return `
      <div style="max-height: 200px; overflow-y: auto;">
        <div style="
          position: sticky;
          top: 0;
          background: #f9f9f9;
          font-weight: bold;
          padding: 8px;
          border-bottom: 1px solid #ccc;
          z-index: 10;
        ">
          ${formattedTime}
        </div>
        <div style="padding: 8px;">
          ${rows.join('')}
        </div>
      </div>
    `;
      },
    },

    legend: {
      show: false,
    },

    xAxis: isTimeSeries
      ? {
        type: 'time',
        name: xAxisName,
        nameLocation: 'middle',
        nameGap: 60,
        axisLabel: {
          rotate: xRotate || 0,
          formatter: (value: string | number) => {
            return formatTimestampForChart(value)
          }
        },
        axisLine: {
          onZero: false,
        },
      }
      : {
        type: 'category',
        data: xAxisData,
        name: xAxisName,
        nameLocation: 'middle',
        nameGap: 60,
        axisLabel: {
          interval: 'auto',
          rotate: xRotate || 0,
        },
        axisLine: {
          onZero: false,
        },
        axisTick: {
          alignWithLabel: true,
        },
      },

    yAxis:
      yAxisNames.length > 0
        ? yAxisNames.map((name, index) => {
          const isRight = index % 2 !== 0;
          return {
            type: 'value',
            name,
            position: isRight ? 'right' : 'left',
            offset: Math.floor(index / 2) * 50,
            alignTicks: true,
            startValue: metric === METRIC_TYPE.DG_PV_GRID_MANAGEMENT ? undefined : 0,
            nameLocation: 'middle',
            nameRotate: isRight ? 270 : 90,
            nameGap: 35,
            axisLabel: {
              formatter: (value: number, _index: number) => {
                if (Math.abs(value) >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B'
                if (Math.abs(value) >= 1_000_000) return (value / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M'
                if (Math.abs(value) >= 1_000) return (value / 1_000).toFixed(1).replace(/\.0$/, '') + 'K'
                return `${value}`
              }
            },
          }
        })
        : [{ type: 'value', name: '' }],

    series: series.map((s) => ({
      ...s,
      showSymbol: showSymbol,
      emphasis: { focus: 'series', blurScope: 'coordinate' } as SeriesOption['emphasis'],
      ...(stacked && s.type === 'bar' ? { stack: 'total' } : {}),
    })) as Array<SeriesOption>,

    grid: {
      // left: 45,
      // right: 45,
      bottom: gridBottom,
      containLabel: true,
    },


    dataZoom: [
      {
        type: 'inside',
      },
    ],

    toolbox: {
      feature: {
        restore: { show: true, title: 'Reset' },
        dataZoom: { title: { zoom: 'Zoom by Time Range', back: 'Zoom Back' }, emphasis: { iconStyle: { borderColor: "blue" } }, yAxisIndex: "none" },
        dataView: {
          icon: `path://M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z
          M14 2v5a1 1 0 0 0 1 1h5
          M8 13h2
          M14 13h2
          M8 17h2
          M14 17h2`,
          backgroundColor: mode ? "#100c2a" : "white",
          textColor: mode ? "white" : "black",
          readOnly: true, optionToContent: (opt) => {
            return renderToString(<DataViewTable option={opt as EChartsOption} isTimeSeries={isTimeSeries} />);
          },
        },
        saveAsImage: {},
        myExportExcel: {
          show: true,
          title: 'Export to Excel',
          icon: 'path://M10 1v2h4V1h2v2h4V1h2v6H8V1h2zm-1 8h18v13H9V9zm2 2v9h14v-9H11z',
          onclick: async function (chart: any) {
            const opt = chart.getOption();
            const seriesData = opt.series || [];

            let xAxisDataExcel = [];
            let xAxisNameExcel = 'Category';

            if (isTimeSeries) {
              // Extract timestamp from first value of each data point and format
              xAxisDataExcel = seriesData[0].data.map((item: any) => {
                const timestamp = item?.value?.[0];
                return timestamp ? new Date(timestamp).toLocaleString('en-GB') : '';
              });
              xAxisNameExcel = 'Time';
            } else {
              xAxisDataExcel = opt.xAxis?.[0]?.data || [];
              xAxisNameExcel = opt.xAxis?.[0]?.name || 'Category';
            }

            const workbook = new ExcelJS.Workbook();
            const sheet = workbook.addWorksheet('Analytical Data');

            // Header row
            const header = [xAxisNameExcel, ...seriesData.map((s: any) => s.name)];
            sheet.addRow(header);

            // Data rows
            for (let i = 0; i < xAxisDataExcel.length; i++) {
              const row = [xAxisDataExcel[i]];
              seriesData.forEach((s: any) => {
                const val = isTimeSeries
                  ? s.data?.[i]?.value?.[1] ?? ''
                  : s.data?.[i] ?? '';

                row.push(typeof val === 'object' && val !== null ? JSON.stringify(val) : val);
              });
              sheet.addRow(row);
            }

            const buffer = await workbook.xlsx.writeBuffer();

            const titleText = opt.title?.[0]?.text || 'data';
            const locale = new Date().toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            });
            const filename = `${titleText} (${siteName})-${locale}.xlsx`;

            saveAs(new Blob([buffer]), filename);
          }
        },
        myFormulaInfo: {
          show: metric === METRIC_TYPE.DEEMED_GENERATION,
          title: 'Explain Analysis',
          icon: `"M7.5 12V10.7361C7.5 9.36566 8.27427 8.11287 9.5 7.5C10.7257 6.88713 11.5 5.61338 11.5 4.24297C11.5 2.19498 9.83978 0.5 7.7918 0.5H7.58498C6.24999 0.5 4.96968 1.03032 4.02569 1.97431L3.5 2.5M7 14.5H8`,
          onclick: showDeemedGenerationFormula
        }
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
  metric: METRIC_TYPE
  siteName: string
  data: Array<Record<string, any>>
  seriesConfig: Array<SeriesConfigItem>
  xAxisKey: string
  title?: string
  xAxisName?: string
  xRotate?: number
  yAxis?: Array<YAxisConfigItem>
  showOnlyTimeOnXAxis?: boolean
  groupByKey?: string;
  allowParamsLabels?: boolean
  stacked?: boolean;
  useAxisMap?: boolean
  axisMap?: Record<string, Array<string>>
  selectedParams?: Array<string>
  isTimeSeries?: boolean
  showSymbol?: boolean
  bottomPad?: number
  mode?: boolean
}

/**
 * Generates the final echarts options for a chart based on the given data and
 * series config.
 *
 * The function takes in the following props:
 * - `metric`: The metric type of the chart.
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
 * - `showOnlyTimeOnXAxis`: Optional, defaults to false, whether to show only the time on the x-axis.
 * - `groupByKey`: Optional, defaults to null, the key to group the data by.
 * - `stacked`: Optional, defaults to false, whether to stack the series.
 * - `useAxisMap`: Optional, defaults to false, whether to use the axis map.
 * - `axisMap`: Optional, defaults to an empty object, the axis map.
 * - `selectedParams`: Optional, defaults to an empty array, the selected parameters to filter by.
 * - `isTimeSeries`: Optional, defaults to false, whether the data is a time series.
 * - `showSymbol`: Optional, defaults to false, whether to show the symbol on the chart.
 * - `bottomPad`: Optional, defaults to 120, the bottom padding of the chart.
 * - `mode`: Optional, application theme.
 * The function returns an `EChartsOption` object.
 */
export function generateFinalOptions({
  metric,
  siteName,
  data,
  seriesConfig,
  xAxisKey,
  title = '',
  xAxisName = '',
  xRotate,
  yAxis = [],
  showOnlyTimeOnXAxis = false,
  groupByKey,
  allowParamsLabels,
  stacked = false,
  useAxisMap = false,
  axisMap = {},
  selectedParams,
  isTimeSeries = false,
  showSymbol = false,
  bottomPad = 120,
  mode
}: FinalOptionsProps): EChartsOption {

  /**
   * Extracts the unique dates from the given data and returns them as an array.
   * If `showOnlyTimeOnXAxis` is true, the dates are formatted to only show the time
   * and the date is only shown once.
   *
   * @param {Array<Record<string, any>>} data The data to extract the dates from.
   * @param {boolean} showOnlyTimeOnXAxis Whether to show only the time on the x-axis.
   * @returns {Array<string>} The array of unique dates.
   */
  const { xAxisData, originalDateTimeList } = (() => {
    const uniqueDateTimeList = Array.from(
      new Set(data.map((item) => item[xAxisKey]).filter(Boolean))
    );

    if (!showOnlyTimeOnXAxis) {
      return { xAxisData: uniqueDateTimeList, originalDateTimeList: uniqueDateTimeList };
    }

    /**
     * A set to keep track of the dates we have seen so we don't repeat them.
     */
    const seenDates = new Set<string>();

    /**
     * Maps over the unique dates and formats them to only show the time
     * and the date is only shown once.
     */
    const resultXAxisData = uniqueDateTimeList.map((val) => {
      const [dateStr, timeFull] = val.split(' ');
      const timeStr = timeFull?.slice(0, 5);

      if (!timeStr) {
        return dateStr;
      }

      if (!seenDates.has(dateStr)) {
        seenDates.add(dateStr);
        return `${dateStr} ${timeStr}`;
      }

      return timeStr;
    });

    return { xAxisData: resultXAxisData, originalDateTimeList: uniqueDateTimeList };
  })();

  /**
   * Generates an array of series data based on the given data and series config.
   */
  const series = generateSeriesData({ data, seriesConfig, groupByKey, timestampKey: xAxisKey, useAxisMap, axisMap, selectedParams, allowParamsLabels, isTimeSeries });

  /**
   * Generates the final echarts options based on the generated series data.
   */
  return generateOptions({
    metric,
    siteName,
    series,
    xAxisData,
    originalDateTimeList,
    title,
    xAxisName,
    xRotate,
    yAxisNames: yAxis.map((y) => y.name),
    stacked,
    bottomPad,
    isTimeSeries,
    showSymbol,
    mode
  })
}

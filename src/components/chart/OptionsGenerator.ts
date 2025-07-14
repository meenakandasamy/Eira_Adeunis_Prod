import type {
  EChartsOption,
  SeriesOption as EChartsSeriesOption,
} from 'echarts'

interface OptionsGeneratorProps {
  series: Array<EChartsSeriesOption>
  xAxisData: Array<any>
  chartType: 'line' | 'bar'
  xAxisName?: string
  yAxisNames?: Array<string>
  title?: string
}

export function generateOptions({
  series,
  xAxisData,
  xAxisName = '',
  yAxisNames = [],
  title = '',
}: OptionsGeneratorProps): EChartsOption {
  return {
    title: { text: title },
    tooltip: { trigger: 'axis' },
    legend: {
      data: series.map((s) => s.name).filter((n): n is string => !!n),
    },
    xAxis: {
      type: 'category',
      data: xAxisData,
      name: xAxisName,
      axisLabel: {
        formatter: (val: string) =>
          val.length > 10 ? val.slice(0, 10) + '...' : val,
      },
    },
    yAxis:
      yAxisNames.length > 1
        ? yAxisNames.map((name) => ({ type: 'value', name }))
        : [{ type: 'value', name: yAxisNames[0] || '' }],
    series,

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

    toolbox: {
      feature: {
        dataZoom: { yAxisIndex: 'none' },
        dataView: { readOnly: false },
        saveAsImage: {},
      },
      right: 10,
    },

    aria: {
      enabled: true,
    },
    visualMap: undefined,
  }
}

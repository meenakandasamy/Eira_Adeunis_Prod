import {
  CHART_TYPE,
  METRIC_TYPE,
  RANGE_TYPE,
  generateChartConfigFromEquipParamMap,
  generateChartConfigFromInputCurrents,
} from '../analytics/AnalyticsConstants'
import type { EquipParamMap } from '../analytics/AnalyticsConstants'
import type { YAxisConfigItem } from './ChartWrapper'
import type { SeriesConfigItem } from './SeriesDataGenerator'

interface ChartConfig {
  seriesConfig: Array<SeriesConfigItem>
  yAxis: Array<YAxisConfigItem>
  xAxisKey: string
  title: string
  xAxisName: string
  showOnlyTimeOnXAxis?: boolean
  xRotate?: number
  stacked?: boolean
  groupByKey?: string
  allowParamsLabels?: boolean
  useAxisMap?: boolean
  isTimeSeries?: boolean
  showSymbol?: boolean
  axisMap?: Record<string, Array<string>>
}

interface ChartConfigParams {
  chartType: CHART_TYPE
  rangeType?: RANGE_TYPE
  axisMap?: EquipParamMap
  data?: Array<Record<string, any>>
  numberOfDays?: number
}

// Helper function for x-axis name
const getXAxisName = (chartType: string, fallback: string = 'Time') =>
  chartType === CHART_TYPE.BAR ? 'Date' : fallback

// Chart configuration definitions
const chartConfigurations: Partial<
  Record<METRIC_TYPE, (params: ChartConfigParams) => ChartConfig>
> = {
  [METRIC_TYPE.DAILY_GENERATION]: ({ chartType }: ChartConfigParams) => ({
    seriesConfig:
      chartType === CHART_TYPE.BAR
        ? [
            {
              key: 'irradiation',
              name: 'Insolation (kWh/m²)',
              type: CHART_TYPE.LINE,
              yAxisIndex: 0,
            },
            {
              key: 'todayEnergy',
              name: 'Energy Generation (kWh)',
              type: CHART_TYPE.BAR,
              yAxisIndex: 1,
            },
          ]
        : [
            {
              key: 'irradiation',
              name: 'Irradiation (W/m²) ',
              type: CHART_TYPE.LINE,
              yAxisIndex: 0,
            },
            {
              key: 'totalActivePower',
              name: 'Active Power (kW)',
              type: CHART_TYPE.LINE,
              yAxisIndex: 1,
            },
          ],
    yAxis: [
      {
        name:
          chartType === CHART_TYPE.BAR
            ? 'Insolation (kWh/m²)'
            : 'Irradiation (W/m²)',
        index: 0,
      },
      {
        name:
          chartType === CHART_TYPE.BAR
            ? 'Energy Generation (kWh)'
            : 'Active Power (kW)',
        index: 1,
      },
    ],
    xAxisKey: 'timeStamp',
    isTimeSeries: chartType === CHART_TYPE.LINE,
    showSymbol: chartType === CHART_TYPE.BAR,
    title: 'Daily Generation',
    xRotate: chartType === CHART_TYPE.LINE ? 55 : 0,
    xAxisName: getXAxisName(chartType),
    showOnlyTimeOnXAxis: chartType === CHART_TYPE.LINE,
  }),

  [METRIC_TYPE.SPECIFIC_YIELD]: ({
    chartType,
    rangeType,
    numberOfDays,
  }: ChartConfigParams) => {
    console.log({
      chartType,
      rangeType,
      numberOfDays,
      comd: numberOfDays! === 0,
    })

    return {
      seriesConfig: [
        {
          key: 'todayEnergy',
          name: 'Energy Generation (kWh)',
          type: CHART_TYPE.BAR,
          yAxisIndex: 0,
        },
        {
          key: 'specificYield',
          name: 'Specific Yield',
          type: CHART_TYPE.LINE,
          yAxisIndex: 1,
        },
      ],
      yAxis: [
        { name: 'Energy Generation (kWh)', index: 0 },
        { name: 'Specific Yield', index: 1 },
      ],
      xAxisKey:
        chartType === CHART_TYPE.BAR ||
        (rangeType !== RANGE_TYPE.DAILY &&
          chartType === CHART_TYPE.LINE &&
          numberOfDays! > 0)
          ? 'timeStamp'
          : 'equipmentName',
      xAxisName:
        chartType === CHART_TYPE.BAR ? getXAxisName(chartType) : 'Equipment',
      xRotate: chartType === CHART_TYPE.BAR ? 0 : 30,
      title: 'Specific Yield',
      showOnlyTimeOnXAxis: false,
      showSymbol: chartType === CHART_TYPE.BAR,
      groupByKey:
        (chartType === CHART_TYPE.LINE && numberOfDays! === 1) ||
        chartType === CHART_TYPE.BAR
          ? undefined
          : 'equipmentName',
    }
  },

  [METRIC_TYPE.INVERTER_EFFICIENCY]: ({ chartType }: ChartConfigParams) => ({
    seriesConfig: [
      {
        key: 'inverterEfficiency',
        name: 'Efficiency (%)',
        type: chartType === CHART_TYPE.LINE ? CHART_TYPE.LINE : CHART_TYPE.BAR,
        yAxisIndex: 0,
      },
    ],
    yAxis: [{ name: 'Efficiency (%)', index: 0 }],
    xAxisKey: 'timeStamp',
    xAxisName: getXAxisName(chartType),
    xRotate: chartType === CHART_TYPE.LINE ? 55 : 0,
    isTimeSeries: chartType === CHART_TYPE.LINE,
    title: 'Inverter Efficiency',
    showOnlyTimeOnXAxis: true,
    groupByKey: 'equipmentName',
    allowParamsLabels: false,
  }),

  [METRIC_TYPE.DG_PV_GRID_MANAGEMENT]: ({ chartType }: ChartConfigParams) => {
    const unit = chartType === CHART_TYPE.LINE ? '(kW)' : '(kWh)'
    const commonSeries = [
      {
        key: 'gridMeter',
        name: `Grid ${unit}`,
        color: '#808080b3',
      },
      { key: 'solarMeter', name: `Solar ${unit}`, color: '#ffa50080' },
      { key: 'dgMeter', name: `DG ${unit}`, color: '#1e90ffb3' },
    ]

    const seriesConfig = commonSeries.map((item) => ({
      ...item,
      type: chartType,
      yAxisIndex: 0,
      isAreaChart: chartType === CHART_TYPE.LINE,
    }))

    return {
      seriesConfig,
      yAxis: [
        {
          name: `${CHART_TYPE.LINE === chartType ? 'Active Power' : 'Energy Generation'} ${unit}`,
          index: 0,
        },
      ],
      xAxisKey: 'timeStamp',
      xAxisName: getXAxisName(chartType),
      title: 'DG PV Grid Management',
      showOnlyTimeOnXAxis: true,
      xRotate: chartType === CHART_TYPE.LINE ? 55 : 0,
      isTimeSeries: chartType === CHART_TYPE.LINE,
      stacked: chartType === CHART_TYPE.BAR,
    }
  },

  [METRIC_TYPE.ACTIVE_POWER]: () => ({
    seriesConfig: [
      {
        key: 'ActivePower',
        name: 'Active Power (kW)',
        type: CHART_TYPE.LINE,
        yAxisIndex: 0,
      },
    ],
    yAxis: [{ name: 'Active Power (kW)', index: 0 }],
    xAxisKey: 'TimeStamp',
    title: 'Active Power',
    xAxisName: 'Time',
    xRotate: 55,
    isTimeSeries: true,
    showOnlyTimeOnXAxis: true,
    groupByKey: 'equipmentName',
    allowParamsLabels: false,
  }),

  [METRIC_TYPE.CO2_AVOIDANCE]: ({ chartType }: ChartConfigParams) => ({
    seriesConfig: [
      {
        key: 'todayEnergy',
        name: 'Energy Generation (kWh)',
        type: CHART_TYPE.BAR,
        yAxisIndex: 1,
      },
      {
        key: 'co2',
        name: 'CO2 Avoidance (T)',
        type: CHART_TYPE.LINE,
        yAxisIndex: 0,
      },
      {
        key: 'treesPlanted',
        name: 'Trees Planted',
        type: CHART_TYPE.LINE,
        yAxisIndex: 2,
      },
    ],
    yAxis: [
      { name: 'CO2 Avoidance (T)', index: 0 },
      { name: 'Energy Generation (kWh)', index: 1 },
      { name: 'Trees Planted', index: 2 },
    ],
    xAxisKey: 'timestamp',
    xAxisName: 'Date',
    showSymbol: chartType === CHART_TYPE.BAR,
    title: 'CO2 Avoidance',
  }),

  [METRIC_TYPE.DEEMED_GENERATION]: ({ chartType }: ChartConfigParams) => {
    const commonKeys = [
      {
        key: 'todayEnergy',
        name:
          chartType === CHART_TYPE.LINE
            ? 'Generation (kWh)'
            : 'Today Generation (kWh)',
      },
      {
        key: 'deemedGeneration',
        name:
          chartType === CHART_TYPE.LINE
            ? 'Instant Deemed Generation (kWh)'
            : 'Deemed Generation (kWh)',
      },
      {
        key: 'potentialGeneration',
        name:
          chartType === CHART_TYPE.LINE
            ? 'Instant Potential Generation (kWh)'
            : 'Potential Generation (kWh)',
      },
      { key: 'setPoint', name: 'Set Point (%)', yAxisIndex: 1 },
      {
        key: 'irradiation',
        name:
          chartType === CHART_TYPE.LINE
            ? 'Irradiation (W/m²)'
            : 'Insolation (kWh/m²)',
        yAxisIndex: 2,
      },
    ]

    const seriesConfig = commonKeys.map(({ key, name, yAxisIndex = 0 }) => ({
      key,
      name,
      type: chartType,
      yAxisIndex,
    }))

    return {
      seriesConfig,
      yAxis: [
        {
          name:
            chartType === CHART_TYPE.LINE
              ? 'Energy Generation (kW)'
              : 'Energy Generation (kWh)',
          index: 0,
        },
        { name: 'Set Point (%)', index: 1 },
        {
          name:
            chartType === CHART_TYPE.LINE
              ? 'Irradiation (W/m²)'
              : 'Insolation (kWh/m²)',
          index: 2,
        },
      ],
      xAxisKey: 'timeStamp',
      title: 'Deemed Generation',
      isTimeSeries: chartType === CHART_TYPE.LINE,
      xAxisName: getXAxisName(chartType),
      showOnlyTimeOnXAxis: chartType === CHART_TYPE.LINE,
    }
  },

  [METRIC_TYPE.PERFORMANCE_RATIO]: () => ({
    seriesConfig: [
      {
        key: 'performanceRatio',
        name: 'Performance Ratio (%)',
        type: CHART_TYPE.BAR,
        yAxisIndex: 0,
      },
    ],
    yAxis: [{ name: 'Performance Ratio (%)', index: 0 }],
    xAxisKey: 'timestamp',
    xAxisName: 'Date',
    title: 'Performance Ratio',
  }),

  [METRIC_TYPE.PARAMETER_COMPARISON]: ({ axisMap }) => {
    if (!axisMap)
      return {
        seriesConfig: [],
        yAxis: [],
        xAxisKey: '',
        xAxisName: '',
        title: '',
      }
    const chartConfig = generateChartConfigFromEquipParamMap(axisMap)

    return {
      seriesConfig: chartConfig.seriesConfig,
      yAxis: chartConfig.yAxis,
      xAxisKey: 'TimeStamp',
      xAxisName: 'Time',
      title: 'Parameter Comparison',
      showOnlyTimeOnXAxis: true,
      isTimeSeries: true,
      groupByKey: 'equipmentName',
      useAxisMap: true,
      axisMap,
    }
  },

  [METRIC_TYPE.STRING_CURRENT]: ({ data }) => {
    const chartConfig = generateChartConfigFromInputCurrents(data![0])

    return {
      seriesConfig: chartConfig.seriesConfig,
      yAxis: chartConfig.yAxis,
      xAxisKey: 'TimeStamp',
      title: 'String Current',
      xAxisName: 'Time',
      showOnlyTimeOnXAxis: true,
      isTimeSeries: true,
      groupByKey: 'equipmentName',
    }
  },

  [METRIC_TYPE.REVENUE_GENERATION]: ({ data }) => {
  // ✅ Determine valid currency unit from data
  const validCurrency =
    data?.find((item) => item.currencyUnits && item.currencyUnits !== 'N/A')
      ?.currencyUnits || 'N/A'

  return {
    seriesConfig: [
      {
        key: 'todayEnergy',
        name: 'Energy Generation (kWh)',
        type: CHART_TYPE.BAR,
        yAxisIndex: 0,
      },
      {
        key: 'pvRevenue',
        name: `PV Revenue (${validCurrency})`,
        type: CHART_TYPE.BAR,
        yAxisIndex: 1,
      },
      {
        key: 'dgRevenue',
        name: `DG Revenue (${validCurrency})`,
        type: CHART_TYPE.BAR,
        yAxisIndex: 1,
      },
      {
        key: 'gridRevenue',
        name: `Grid Revenue (${validCurrency})`,
        type: CHART_TYPE.BAR,
        yAxisIndex: 1,
      },
      {
        key: 'pvCost',
        name: `PV Cost (${validCurrency})`,
        type: CHART_TYPE.LINE,
        yAxisIndex: 2,
      },
      {
        key: 'dgCost',
        name: `DG Cost (${validCurrency})`,
        type: CHART_TYPE.LINE,
        yAxisIndex: 2,
      },
      {
        key: 'gridCost',
        name: `Grid Cost (${validCurrency})`,
        type: CHART_TYPE.LINE,
        yAxisIndex: 2,
      },
    ],
    yAxis: [
      { name: 'Energy Generation (kWh)', index: 0 },
      { name: `Revenue (${validCurrency})`, index: 1 },
      { name: `Cost (${validCurrency})`, index: 2 },
    ],
    xAxisKey: 'timestamp',
    xAxisName: 'Date',
    showSymbol: true,
    title: 'Revenue Generation',
  }
},


  [METRIC_TYPE.INVERTER_YIELD_RANKING]: ({
    chartType,
    rangeType,
  }: ChartConfigParams) => {
    const timeBased =
      chartType !== CHART_TYPE.LINE || rangeType !== RANGE_TYPE.DAILY
    return {
      seriesConfig: [
        {
          key: 'specificYield',
          name: 'Specific Yield',
          type: CHART_TYPE.BAR,
          yAxisIndex: 0,
        },
      ],
      yAxis: [{ name: 'Specific Yield', index: 0 }],
      xAxisKey: timeBased ? 'timeStamp' : 'equipmentName',
      xAxisName: timeBased ? getXAxisName(chartType) : 'Equipment',
      xRotate: timeBased ? 0 : 30,
      title: 'Inverter Yield Ranking',
      showOnlyTimeOnXAxis: false,
      groupByKey: 'equipmentName',
    }
  },
}

export { chartConfigurations }

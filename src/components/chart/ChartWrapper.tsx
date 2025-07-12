import React from 'react';
import ReactECharts from 'echarts-for-react';
import { generateSeriesData } from './SeriesDataGenerator';
import { generateOptions } from './OptionsGenerator';
import type { SeriesConfigItem } from './SeriesDataGenerator';
import type { EChartsOption } from 'echarts';

interface ChartWrapperProps {
    chartName: string
    data: Array<Record<string, any>>
}

interface YAxisConfigItem {
    name: string
    index?: number
}

interface FinalOptionsProps {
    data: Array<Record<string, any>>
    seriesConfig: Array<SeriesConfigItem>
    xAxisKey: string
    title?: string
    xAxisName?: string
    yAxis?: Array<YAxisConfigItem>
    chartType?: 'line' | 'bar'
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
 *
 * The function returns an `EChartsOption` object.
 */
export function generateFinalOptions({
    data,
    seriesConfig,
    xAxisKey,
    title = '',
    xAxisName = '',
    yAxis = [],
    chartType = 'line',
}: FinalOptionsProps): EChartsOption {
    const series = generateSeriesData({ data, seriesConfig })
    const xAxisData = data.map((item) => item[xAxisKey])

    return generateOptions({
        series,
        xAxisData,
        title,
        xAxisName,
        chartType,
        yAxisNames: yAxis.map(y => y.name),
    })
}


export const ChartWrapper: React.FC<ChartWrapperProps> = ({ chartName, data }) => {
    let renderOptions: EChartsOption = {
        title: { text: 'No Data' },
        xAxis: { type: 'category', data: [] },
        yAxis: { type: 'value' },
        series: [],
    };

    if (chartName === 'Daily Generation') {
        const seriesConfig: Array<SeriesConfigItem> = [
            { key: 'irradiation', name: 'Irradiation', type: 'line', yAxisIndex: 0 },
            { key: 'totalActivePower', name: 'Total Active Power', type: 'bar', yAxisIndex: 1 },
        ];

        const yAxis: Array<YAxisConfigItem> = [
            { name: 'Irradiation', index: 0 },
            { name: 'Active Power (kW)', index: 1 },
        ];

        renderOptions = generateFinalOptions({
            data,
            seriesConfig,
            xAxisKey: 'timeStamp',
            title: "Daily Generation",
            xAxisName: 'Time',
            yAxis,
        });
    }

    return (
        <ReactECharts
            option={renderOptions}
            style={{ height: '100%', width: '100%' }}
        />
    );
};



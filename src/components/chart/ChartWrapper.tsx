import React from 'react';
import ReactECharts from 'echarts-for-react';
import { FileWarning } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { MetricType } from '../analytics/AnalyticsConstants';
import { generateFinalOptions } from './OptionsGenerator';
import type { SeriesConfigItem } from './SeriesDataGenerator';
import type { EChartsOption } from 'echarts';

interface ChartWrapperProps {
    chartName: string | null
    data: Array<Record<string, any>>
    chartType: 'line' | 'bar'
    rangeType: string
}

export interface YAxisConfigItem {
    name: string
    index?: number
}

/**
 * A wrapper around the echarts component that renders a chart based on the given data and type.
 *
 * If the given data is empty, it renders a centered alert instead of the chart.
 *
 * @param chartName - The name of the chart to render.
 * @param data - The data to render in the chart.
 * @param chartType - The type of the chart to render. Can be either 'line' or 'bar'.
 * @param rangeType - The type of the date range selected. Can be either 'daily', 'weekly', 'monthly', or 'yearly'.
 */
export const ChartWrapper: React.FC<ChartWrapperProps> = ({ chartName, data, chartType, rangeType }) => {
    if (data.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center px-4">
                <Alert
                    variant="default"
                    className="w-full max-w-lg bg-muted/30 border border-muted-foreground/20 rounded-xl shadow-md p-6 text-center"
                >
                    <AlertTitle className="text-xl font-semibold text-muted-foreground">
                        <FileWarning className="mx-auto mb-4 h-10 w-10 text-muted-foreground" /> No Data Available
                    </AlertTitle>

                    <AlertDescription className="mt-2 text-sm text-muted-foreground flex justify-center items-center">
                        We couldn't find any data for your current selection.
                        <br />
                        Try adjusting your filters or selecting a different date range.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    let renderOptions: EChartsOption = {
        title: { text: 'No Data' },
        xAxis: { type: 'category', data: [] },
        yAxis: { type: 'value' },
        series: [],
    };

    if (chartName === MetricType.DailyGeneration) {
        let seriesConfig: Array<SeriesConfigItem> = [
            { key: 'irradiation', name: 'Irradiance (W/m²)', type: 'line', yAxisIndex: 0 },
            { key: 'totalActivePower', name: 'Active Power (kW)', type: 'line', yAxisIndex: 1 },
        ];

        let yAxis: Array<YAxisConfigItem> = [
            { name: 'Irradiance (W/m²)', index: 0 },
            { name: 'Total Active Power (kW)', index: 1 },
        ];

        if (chartType === 'bar' || rangeType !== 'daily') {
            seriesConfig = [
                { key: 'irradiation', name: 'Irradiation (kW/m²)', type: 'line', yAxisIndex: 0 },
                { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: 'bar', yAxisIndex: 1 },
            ];

            yAxis = [
                { name: 'Irradiation (kW/m²)', index: 0 },
                { name: 'Energy Generation (kWh)', index: 1 },
            ];
        }

        renderOptions = generateFinalOptions({
            data,
            seriesConfig,
            xAxisKey: 'timeStamp',
            title: "Daily Generation",
            xAxisName: 'Time',
            yAxis,
            chartType: 'line',
            showOnlyTimeOnXAxis: true
        });
    } else if (chartName === MetricType.SpecificYield) {

        let seriesConfig: Array<SeriesConfigItem> = [
            { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: 'bar', yAxisIndex: 0 },
            { key: 'specificYield', name: 'Specific Yield', type: 'line', yAxisIndex: 1 },
        ];

        let yAxis: Array<YAxisConfigItem> = [
            { name: 'Energy Generation (kWh)', index: 0 },
            { name: 'Specific Yield', index: 1 },
        ];
        console.log(chartType, rangeType);

        if (chartType === 'line' && rangeType !== 'daily') {
            seriesConfig = [
                { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: 'bar', yAxisIndex: 0 },
                { key: 'specificYield', name: 'Specific Yield', type: 'line', yAxisIndex: 1 },
            ];

            yAxis = [
                { name: 'Energy Generation (kWh)', index: 0 },
                { name: 'Specific Yield', index: 1 },
            ];
        }
        console.log(data);

        renderOptions = generateFinalOptions({
            data,
            seriesConfig,
            xAxisKey: chartType !== 'line' || rangeType !== 'daily' ? 'timeStamp' : 'equipmentName',
            title: "Daily Generation",
            xAxisName: chartType !== 'line' || rangeType !== 'daily' ? 'Time' : 'Equipment',
            xRotate: chartType !== 'line' || rangeType !== 'daily' ? 0 : 30,
            yAxis,
            chartType: 'line',
            showOnlyTimeOnXAxis: false,
            groupByKey: chartType !== 'line' || rangeType !== 'daily' ? 'equipmentName' : undefined
        });
        console.log(renderOptions);

    }

    return (
        <ReactECharts
            option={renderOptions}
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'canvas' }}
            notMerge={true}
            lazyUpdate={true}
        />
    );
};



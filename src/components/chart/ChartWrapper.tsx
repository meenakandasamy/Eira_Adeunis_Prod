import React from 'react';
import ReactECharts from 'echarts-for-react';
import { FileWarning } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { CHART_TYPE, METRIC_TYPE, RANGE_TYPE } from '../analytics/AnalyticsConstants';
import { generateFinalOptions } from './OptionsGenerator';

import type { SeriesConfigItem } from './SeriesDataGenerator';
import type { EChartsOption } from 'echarts';

interface ChartWrapperProps {
    chartName: string | null
    data: Array<Record<string, any>>
    chartType: CHART_TYPE
    rangeType: RANGE_TYPE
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

    if (chartName === METRIC_TYPE.DAILY_GENERATION) {
        let seriesConfig: Array<SeriesConfigItem> = [
            { key: 'irradiation', name: 'Irradiance (W/m²)', type: CHART_TYPE.LINE, yAxisIndex: 0, },
            { key: 'totalActivePower', name: 'Active Power (kW)', type: CHART_TYPE.LINE, yAxisIndex: 1 },
        ];

        let yAxis: Array<YAxisConfigItem> = [
            { name: 'Irradiance (W/m²)', index: 0 },
            { name: 'Total Active Power (kW)', index: 1 },
        ];

        if (chartType === CHART_TYPE.BAR) {
            seriesConfig = [
                { key: 'irradiation', name: 'Irradiation (kW/m²)', type: CHART_TYPE.LINE, yAxisIndex: 0 },
                { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: CHART_TYPE.BAR, yAxisIndex: 1 },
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
            chartType: CHART_TYPE.LINE,
            showOnlyTimeOnXAxis: chartType === CHART_TYPE.LINE,
        });
    } else if (chartName === METRIC_TYPE.SPECIFIC_YIELD) {

        let seriesConfig: Array<SeriesConfigItem> = [
            { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: CHART_TYPE.BAR, yAxisIndex: 0 },
            { key: 'specificYield', name: 'Specific Yield', type: CHART_TYPE.LINE, yAxisIndex: 1 },
        ];

        let yAxis: Array<YAxisConfigItem> = [
            { name: 'Energy Generation (kWh)', index: 0 },
            { name: 'Specific Yield', index: 1 },
        ];

        if (chartType === CHART_TYPE.LINE && rangeType !== RANGE_TYPE.DAILY) {
            seriesConfig = [
                { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: CHART_TYPE.BAR, yAxisIndex: 0 },
                { key: 'specificYield', name: 'Specific Yield', type: CHART_TYPE.LINE, yAxisIndex: 1 },
            ];

            yAxis = [
                { name: 'Energy Generation (kWh)', index: 0 },
                { name: 'Specific Yield', index: 1 },
            ];
        }

        const timeBased = chartType !== CHART_TYPE.LINE || rangeType !== RANGE_TYPE.DAILY;

        renderOptions = generateFinalOptions({
            data,
            seriesConfig,
            xAxisKey: timeBased ? 'timeStamp' : 'equipmentName',
            title: "Specific Yield",
            xAxisName: timeBased ? 'Time' : 'Equipment',
            xRotate: timeBased ? 0 : 30,
            yAxis,
            chartType: CHART_TYPE.LINE,
            showOnlyTimeOnXAxis: false,
            groupByKey: chartType === CHART_TYPE.LINE && rangeType !== RANGE_TYPE.DAILY ? 'equipmentName' : undefined
        });

    } else if (chartName === METRIC_TYPE.ENERGY_PERFORMANCE) {

        let seriesConfig: Array<SeriesConfigItem> = [
            { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: CHART_TYPE.BAR, yAxisIndex: 0 },
        ];

        let yAxis: Array<YAxisConfigItem> = [
            { name: 'Energy Generation (kWh)', index: 0 },
        ];

        if (chartType === CHART_TYPE.LINE) {
            seriesConfig = [
                { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: CHART_TYPE.LINE, yAxisIndex: 0 },
            ];

            yAxis = [
                { name: 'Energy Generation (kWh)', index: 0 },
            ];
        }

        renderOptions = generateFinalOptions({
            data,
            seriesConfig,
            xAxisKey: 'timeStamp',
            title: "Energy Performance",
            xAxisName: 'Time',
            yAxis,
            chartType: CHART_TYPE.LINE,
            showOnlyTimeOnXAxis: true,
            groupByKey: 'equipmentName'
        });

    } else if (chartName === METRIC_TYPE.DG_PV_GRID_MANAGEMENT) {
        let seriesConfig: Array<SeriesConfigItem> = [
            { key: 'gridMeter', name: 'Grid (kW)', type: CHART_TYPE.LINE, yAxisIndex: 0, isAreaChart: true },
            { key: 'solarMeter', name: 'Solar (kW)', type: CHART_TYPE.LINE, yAxisIndex: 0, isAreaChart: true },
            { key: 'dgMeter', name: 'DG (kW)', type: CHART_TYPE.LINE, yAxisIndex: 0, isAreaChart: true },
        ];

        let yAxis: Array<YAxisConfigItem> = [
            { name: 'Active Power (kW)', index: 0 },
        ];

        if (chartType === CHART_TYPE.BAR) {
            seriesConfig = [
                { key: 'todayEnergy', name: 'Energy Generation (kWh)', type: CHART_TYPE.LINE, yAxisIndex: 0 },
            ];

            yAxis = [
                { name: 'Energy Generation (kWh)', index: 0 },
            ];
        }


        renderOptions = generateFinalOptions({
            data,
            seriesConfig,
            xAxisKey: 'timeStamp',
            title: "DG PV Grid Management",
            xAxisName: 'Time',
            yAxis,
            chartType: CHART_TYPE.LINE,
            showOnlyTimeOnXAxis: true,
        });
        console.log(data, renderOptions);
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



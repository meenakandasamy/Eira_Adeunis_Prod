import React from 'react';
import ReactECharts from 'echarts-for-react';
import { generateFinalOptions } from './OptionsGenerator';
import ChartAlert from './ChartAlertContainer';
import { chartConfigurations } from './chartConfiguration';
import type { CHART_TYPE, METRIC_TYPE, RANGE_TYPE } from '../analytics/AnalyticsConstants';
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
        return <ChartAlert
            title="No Data Available"
            description={
                <>
                    We couldn't find any data for your current selection.
                    <br />
                    Try adjusting your filters or selecting a different date range.
                </>
            }
        />
    }

    let renderOptions: EChartsOption = {
        title: { text: 'No Data' },
        xAxis: { type: 'category', data: [] },
        yAxis: { type: 'value' },
        series: [],
    };

    if (!chartName) {
        return (
            <ChartAlert
                title="No Analysis Type Selected"
                description={
                    <>
                        Please select an analysis type.
                        <br />
                        And try again.
                    </>
                }
            />
        );
    }

    // Generate the final options based on the chart name
    const chartBuilder = chartConfigurations[chartName as METRIC_TYPE];

    if (!chartBuilder) {
        return (
            <ChartAlert
                title="Chart Configuration Missing"
                description="The selected analysis type has no associated chart configuration."
            />
        );
    }

    const config = chartBuilder({ chartType, rangeType });
    renderOptions = generateFinalOptions({
        metric: chartName as METRIC_TYPE,
        data,
        ...config
    });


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



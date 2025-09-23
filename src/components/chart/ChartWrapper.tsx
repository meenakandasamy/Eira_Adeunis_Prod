import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Loader } from 'lucide-react';
import { CHART_TYPE } from '../analytics/AnalyticsConstants';
import { generateFinalOptions } from './OptionsGenerator';
import ChartAlert from './ChartAlertContainer';
import { chartConfigurations } from './chartConfiguration';
import { generateRaceChartOption } from './RaceChartGenerator';
import type { EChartsInstance } from 'echarts-for-react';
import type { EChartsOption, SeriesOption } from 'echarts';
import type { RaceChartData } from './RaceChartGenerator';
import type { EquipParamMap, METRIC_TYPE, RANGE_TYPE } from '../analytics/AnalyticsConstants';
import type { DateRange } from 'react-day-picker';

interface ChartWrapperProps {
    chartName: string | null
    data: Array<Record<string, any>>
    chartType: CHART_TYPE
    rangeType: RANGE_TYPE
    axisMap: EquipParamMap
    dateRange?: DateRange
    selectedParams?: Array<string>
    bottomPad?: number
    theme?: string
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
 * @param axisMap - The axis map for the chart.
 * @param selectedParams - The selected parameters to filter by.
 * @param bottomPad - The bottom padding of the chart.
 * @param theme - The theme to use for the chart.
 * @returns A React component that renders a chart based on the given data and type.
 */
export const ChartWrapper: React.FC<ChartWrapperProps> = ({ chartName, data, chartType, rangeType, axisMap, dateRange, selectedParams, bottomPad, theme }) => {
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

    if (chartType === CHART_TYPE.BAR_RACE) {
        const raceOption = generateRaceChartOption(data as Array<RaceChartData>);
        return (
            <ReactECharts
                option={raceOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
                notMerge={true}
                lazyUpdate={true}
            />
        );
    }

    // Generate the final options generator based on the chart name
    /**
     * @type {(chartType: CHART_TYPE, rangeType: RANGE_TYPE, axisMap: EquipParamMap) => EChartsOption}
     * @description Generates the final options for the chart based on the given chart type, range type, and axis map.
     * @returns {EChartsOption}
     */
    const chartBuilder = chartConfigurations[chartName as METRIC_TYPE];

    if (!chartBuilder) {
        return (
            <ChartAlert
                title="Chart Configuration Missing"
                description="The selected analysis type has no associated chart configuration."
            />
        );
    }

    const numberOfDays = dateRange?.to && dateRange.from ? dateRange.to.getDate() - dateRange.from.getDate() : 0;

    // Generate the final configuration
    const config = chartBuilder({ chartType, rangeType, axisMap, data, numberOfDays });

    // Generate the final options using the final configuration
    renderOptions = generateFinalOptions({
        metric: chartName as METRIC_TYPE,
        data,
        selectedParams,
        bottomPad,
        mode: theme === "dark",
        ...config
    });

    const [visibleSeries, setVisibleSeries] = useState<Record<string, boolean>>({});
    const [isChartReady, setIsChartReady] = useState(false);
    const [chartInstance, setChartInstance] = useState<EChartsInstance | null>(null);

    // Extract series names from renderOptions (or from `config` if available)
    const seriesList = (renderOptions.series || []) as Array<any>;

    useEffect(() => {
        // Initialize visibility state once chart is loaded
        const initialVisibility: Record<string, boolean> = {};
        seriesList.forEach(series => {
            initialVisibility[series.name] = true;
        });
        setVisibleSeries(initialVisibility);
    }, [chartName, JSON.stringify(selectedParams)]);

    // Toggle series visibility
    const toggleSeries = (seriesName: string) => {
        if (!chartInstance) return;

        chartInstance.dispatchAction({
            type: 'legendToggleSelect',
            name: seriesName
        });

        setVisibleSeries(prev => ({
            ...prev,
            [seriesName]: !prev[seriesName]
        }));
    };

    return (
        <>
            <ReactECharts
                key={chartName + chartType + rangeType + JSON.stringify(selectedParams) + theme}
                option={renderOptions}
                theme={theme}
                style={{ height: '80%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
                notMerge={false}
                lazyUpdate={true}
                onChartReady={(_instance) => { setIsChartReady(true); setChartInstance(_instance); }}
            />

            {seriesList.length > 0 && (
                <div className="mt-4 max-h-[15vh] w-full px-2 flex flex-col justify-center items-center overflow-hidden">
                    {!isChartReady || !chartInstance ? (
                        <div className="flex items-center justify-center w-full h-full">
                            <Loader className="animate-spin" size={20} color="#3b82f6" />
                        </div>
                    ) : (
                        <div
                            className="flex flex-wrap gap-2 content-start h-[11dvh] justify-center"
                            style={{
                                overflowY: 'auto',
                                alignContent: 'flex-start',
                            }}
                        >
                            {seriesList.map(series => {
                                const chartSeries = chartInstance.getOption().series as Array<SeriesOption>;
                                const option = chartInstance.getOption();
                                const chartIndex = chartSeries.findIndex(s => s.name === series.name);
                                const colorPalette = (option.color || ['#000']) as Array<string>;
                                const wrappedIndex = chartIndex >= 0 ? chartIndex % colorPalette.length : 0;
                                const backgroundColor = colorPalette[wrappedIndex] || '#000';
                                const currentSeries = chartSeries.find(s => s.name === series.name);


                                return (
                                    <div
                                        key={series.name}
                                        onClick={() => toggleSeries(series.name)}
                                        className={`flex items-center cursor-pointer px-3 py-1 rounded-md whitespace-nowrap transition-colors duration-200 text-sm ${visibleSeries[series.name]
                                            ? 'bg-gray-100 dark:bg-gray-800'
                                            : 'bg-gray-50 dark:bg-gray-900 opacity-50'
                                            }`}
                                    >
                                        {currentSeries?.type === 'line' ? (
                                            <div
                                                className="w-4 h-0.5 mr-2"
                                                style={{
                                                    backgroundColor,
                                                    borderRadius: '1px',
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="w-3 h-3 rounded-full mr-2"
                                                style={{ backgroundColor }}
                                            />
                                        )}

                                        <span className="truncate">{series.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

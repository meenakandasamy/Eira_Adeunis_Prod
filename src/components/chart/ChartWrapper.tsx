import React, { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Loader } from 'lucide-react';
import { CHART_TYPE, METRIC_TYPE } from '../analytics/AnalyticsConstants';
import { Button } from '../ui/button';
import { generateFinalOptions } from './OptionsGenerator';
import ChartAlert from './ChartAlertContainer';
import { chartConfigurations } from './chartConfiguration';
import { generateRaceChartOption } from './RaceChartGenerator';
import { DataViewTable } from './DataViewTable';
import type { EquipParamMap, EquipmentMaps, RANGE_TYPE } from '../analytics/AnalyticsConstants';
import type { EChartsInstance } from 'echarts-for-react';
import type { EChartsOption, SeriesOption } from 'echarts';
import type { RaceChartData } from './RaceChartGenerator';
import type { DateRange } from 'react-day-picker';
import { calculateTotalSelected, groupCategories } from '@/utils/common/analyticsHelper';

interface ChartWrapperProps {
    chartName: string | null
    siteName: string
    data: Array<Record<string, any>>
    chartType: CHART_TYPE
    rangeType: RANGE_TYPE
    axisMap: EquipParamMap
    equipMaps: EquipmentMaps | null
    dateRange?: DateRange
    selectedEquipments: Array<string>;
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
 * @param siteName - The name of the site to render.
 * @param data - The data to render in the chart.
 * @param chartType - The type of the chart to render. Can be either 'line' or 'bar'.
 * @param rangeType - The type of the date range selected. Can be either 'daily', 'weekly', 'monthly', or 'yearly'.
 * @param axisMap - The axis map for the chart.
 * @param selectedParams - The selected parameters to filter by.
 * @param bottomPad - The bottom padding of the chart.
 * @param theme - The theme to use for the chart.
 * @returns A React component that renders a chart based on the given data and type.
 */
export const ChartWrapper: React.FC<ChartWrapperProps> = (
    {
        chartName,
        siteName,
        data,
        chartType,
        rangeType,
        axisMap,
        equipMaps,
        dateRange,
        selectedParams,
        selectedEquipments,
        bottomPad,
        theme
    }) => {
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

    const grouped = useMemo(() => equipMaps && groupCategories(equipMaps.catgoryAndEquipmap), [equipMaps]);

    const TOTAL_SELECTED = useMemo(() => {
        if (!selectedParams || !grouped) return 0
        return calculateTotalSelected({ groupedMap: grouped, selectedEquipments, selectedParams })
    }, [selectedEquipments, selectedParams, grouped]);

    if (selectedParams && selectedParams.length > 0 && TOTAL_SELECTED > 40) {
        return <ChartAlert
            title="Too Many Parameters Selected"
            description={
                <>
                    We cannot display more than 40 parameters at once.
                    <br />
                    Try adjusting your filters by selecting fewer parameters.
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

    const numberOfDays = dateRange?.to && dateRange.from
        ? Math.abs(Math.floor((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))) + 1
        : 0;

    // Generate the final configuration
    const config = chartBuilder({ chartType, rangeType, axisMap, data, numberOfDays });

    // Generate the final options using the final configuration
    renderOptions = generateFinalOptions({
        metric: chartName as METRIC_TYPE,
        siteName,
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
        if (!chartInstance) return;
        // Initialize visibility state once chart is loaded
        const initialVisibility: Record<string, boolean> = {};
        seriesList.forEach(series => {
            initialVisibility[series.name] = true;
        });
        setVisibleSeries(initialVisibility);
    }, [chartInstance]);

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


    const [showTable, setShowTable] = useState(false);

    if (numberOfDays > 31 &&
        (chartType === CHART_TYPE.LINE ||
            [METRIC_TYPE.ACTIVE_POWER,
            METRIC_TYPE.STRING_CURRENT]
                .includes(chartName as METRIC_TYPE))
        && !showTable) {
        return (
            <div className="w-full h-full relative flex flex-col items-center px-4 pt-6">
                <Button
                    onClick={() => setShowTable(true)}
                    className="absolute top-6 right-4 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md transition-colors duration-200"
                >
                    View Data Table
                </Button>

                <ChartAlert
                    title="Large Date Range Selected"
                    description={
                        <p className="text-sm mt-1">
                            The selected date range exceeds 31 days. For better performance and visualization accuracy, charts are not rendered for this range.
                            <br />
                            You can still view the data in tabular form or export it if needed.
                        </p>
                    }
                />
            </div>
        );
    }


    if (numberOfDays > 31 &&
        (chartType === CHART_TYPE.LINE ||
            [METRIC_TYPE.ACTIVE_POWER,
            METRIC_TYPE.STRING_CURRENT]
                .includes(chartName as METRIC_TYPE))
        && showTable) {
        return (
            <DataViewTable
                option={renderOptions}
                height="60dvh"
                enableConvertToFullDateTimes
                enableDownload
                exportName={chartName}
                closeDrawer={() => setShowTable(false)}
                isTimeSeries={config.isTimeSeries}
            />
        );
    }


    return (
        <>
            <ReactECharts
                option={renderOptions}
                theme={theme}
                style={{ height: '80%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
                notMerge={false}
                lazyUpdate={true}
                autoResize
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

                                const customColor = series.itemStyle?.color || series.lineStyle?.color || series.areaStyle?.color || series.color;

                                const chartIndex = chartSeries.findIndex(s => s.name === series.name);
                                const colorPalette = (option.color || ['#000']) as Array<string>;
                                const wrappedIndex = chartIndex >= 0 ? chartIndex % colorPalette.length : 0;
                                const backgroundColor = customColor ? customColor : colorPalette[wrappedIndex] || '#000';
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

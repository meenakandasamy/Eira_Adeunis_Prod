import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { CHART_TYPE } from '../analytics/AnalyticsConstants';
import { generateFinalOptions } from './OptionsGenerator';
import ChartAlert from './ChartAlertContainer';
import { chartConfigurations } from './chartConfiguration';
import { generateRaceChartOption } from './RaceChartGenerator';
import type { RaceChartData } from './RaceChartGenerator';
import type { EquipParamMap, METRIC_TYPE, RANGE_TYPE } from '../analytics/AnalyticsConstants';
import type { EChartsOption } from 'echarts';

interface ChartWrapperProps {
    chartName: string | null
    data: Array<Record<string, any>>
    chartType: CHART_TYPE
    rangeType: RANGE_TYPE
    axisMap: EquipParamMap
    selectedParams?: Array<string>
    isMobile?: boolean
}

export interface YAxisConfigItem {
    name: string
    index?: number
}

const THEME_KEY = 'theme';

/**
 * Gets the initial theme from the user's preferences.
 *
 * 1. Checks if the theme is stored in sessionStorage.
 *    - If it is, returns the stored theme.
 * 2. Falls back to the system preference.
 *    - If the system prefers a dark theme, returns 'dark'.
 *    - Otherwise, returns 'default'.
 *
 * @returns The initial theme, either 'dark' or 'default'.
 */
const getInitialTheme = () => {
    // 1. Check sessionStorage
    const storedTheme = sessionStorage.getItem(THEME_KEY);
    if (storedTheme === 'dark' || storedTheme === 'light') {
        if (storedTheme === 'light') return 'default';
        return storedTheme;
    }

    // 2. Fall back to system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'default';
};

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
 * @returns A React component that renders a chart based on the given data and type.
 */
export const ChartWrapper: React.FC<ChartWrapperProps> = ({ chartName, data, chartType, rangeType, axisMap, selectedParams, isMobile }) => {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const handleSystemThemeChange = (e: MediaQueryListEvent) => {
            const storedTheme = sessionStorage.getItem(THEME_KEY);
            if (!storedTheme) {
                setTheme(e.matches ? 'dark' : 'default');
            } else {
                setTheme(storedTheme);
            }
        };

        mediaQuery.addEventListener('change', handleSystemThemeChange);

        return () => {
            mediaQuery.removeEventListener('change', handleSystemThemeChange);
        };
    }, []);

    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === THEME_KEY) {
                if (e.newValue === 'dark' || e.newValue === 'light') {
                    setTheme(e.newValue === "dark" ? "dark" : "default");
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);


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

    // Generate the final configuration
    const config = chartBuilder({ chartType, rangeType, axisMap, data });

    // Generate the final options using the final configuration
    renderOptions = generateFinalOptions({
        metric: chartName as METRIC_TYPE,
        data,
        selectedParams,
        isMobile,
        ...config
    });


    return (
        <ReactECharts
            option={renderOptions}
            theme={"default"}
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'canvas' }}
            notMerge={true}
            lazyUpdate={true}
        />
    );
};

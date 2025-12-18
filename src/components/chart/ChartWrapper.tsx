import React, { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { FileSpreadsheetIcon, Loader } from 'lucide-react';
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { format } from 'date-fns'
import { CHART_TYPE, METRIC_TYPE, METRIC_TYPE_LABELS, RANGE_TYPE } from '../analytics/AnalyticsConstants';
import { generateFinalOptions } from './OptionsGenerator';
import ChartAlert from './ChartAlertContainer';
import { chartConfigurations } from './chartConfiguration';
import { generateRaceChartOption } from './RaceChartGenerator';
import { DataViewTable } from './DataViewTable';
import type { EquipParamMap, EquipmentMaps } from '../analytics/AnalyticsConstants';
import type { EChartsInstance } from 'echarts-for-react';
import type { EChartsOption, SeriesOption } from 'echarts';
import type { RaceChartData } from './RaceChartGenerator';
import type { DateRange } from 'react-day-picker';
import { calculateTotalSelected, groupCategories } from '@/utils/common/analyticsHelper';
import { toast } from 'sonner';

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
 * Converts an array of strings that represent dates and/or times to an array of strings in the full datetime format.
 * 
 * @param input - The array of strings to convert.
 * @returns An array of strings in the full datetime format.
 */
function convertToFullDateTimes(input: Array<string>): Array<string> {
    const result: Array<string> = [];
    let currentDate: string | null = null;

    // Iterate through each string in the input array
    for (const item of input) {
        // If the string contains a '-' character, it is in the full datetime format
        if (item.includes('-')) {
            // Split the string into date and time parts
            const [date, time] = item.split(' ');
            // Update the current date variable
            currentDate = date;
            // Add the full datetime string to the result array
            result.push(`${date} ${time}`);
        }
        // If the string does not contain a '-' character, it is only a time
        else if (currentDate) {
            // Add the full datetime string to the result array using the current date variable
            result.push(`${currentDate} ${item}`);
        }
        // If the string does not contain a '-' character and the current date variable is null, throw an error
        else {
            throw new Error("Time provided before any full date.");
        }
    }

    return result;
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
export const ChartWrapper: React.FC<ChartWrapperProps> = (props) => {

    // Destructure props
    const {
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
    } = props

    /*
     * Checks if the selected range type is not applicable for the selected metric.
     * Returns a warning message if the range type is not applicable.
    */
    if ((chartName === METRIC_TYPE.ACTIVE_POWER ||
        chartName === METRIC_TYPE.STRING_CURRENT)
        && (rangeType === RANGE_TYPE.MONTHLY || rangeType === RANGE_TYPE.YEARLY)
    ) {
        return <ChartAlert
            title="Range Type Not Applicable"
            description={
                <>
                    The selected range type is not applicable for this metric.
                    <br />
                    Try another range type or selecting a different date range.
                </>
            }
        />
    }

    /* 
     * Checks if the data is empty and returns a warning message if it is.
     */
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

    // Groups the category and equipment map by their categories
    const grouped = useMemo(() => equipMaps && groupCategories(equipMaps.catgoryAndEquipmap), [equipMaps]);

    // Calculates the total number of selected parameters
    const TOTAL_SELECTED = useMemo(() => {
        if (!selectedParams || !grouped) return 0
        return calculateTotalSelected({ groupedMap: grouped, selectedEquipments, selectedParams })
    }, [selectedEquipments, selectedParams, grouped]);

    /*
     * Checks if the selected parameters are too many and returns a warning message if it is.
     */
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

    /*
     * Checks if the chart name is empty and returns a warning message if it is.
     */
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

    /*
     * Checks if the chart type is bar race and returns a bar race chart if it is.
     */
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

    /*
     * Checks if the chart builder is empty and returns a warning message if it is.
     */
    if (!chartBuilder) {
        return (
            <ChartAlert
                title="Chart Configuration Missing"
                description="The selected analysis type has no associated chart configuration."
            />
        );
    }

    // Calculate the number of days
    const numberOfDays = dateRange?.to && dateRange.from
        ? Math.abs(Math.floor((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))) + 1
        : 0;

    // Generate the final configuration
    const config = chartBuilder({ chartType, rangeType, axisMap, data, numberOfDays });

    // State to track data view
    const [isDataViewOpen, setIsDataViewOpen] = useState(false);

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

    // State to track series visibility
    const [visibleSeries, setVisibleSeries] = useState<Record<string, boolean>>({});
    const [isChartReady, setIsChartReady] = useState(false);
    const [chartInstance, setChartInstance] = useState<EChartsInstance | null>(null);

    useEffect(() => {
        if (!chartInstance) return;

        const container = chartInstance.getDom();

        const observer = new MutationObserver(() => {
            const dataViewHeader = container.querySelector<HTMLHeadingElement>('h4');
            if (dataViewHeader && dataViewHeader.textContent.includes('Data View')) {
                setIsDataViewOpen(true);
            } else {
                setIsDataViewOpen(false);
            }
        });

        observer.observe(container, {
            childList: true,
            subtree: true,
        });

        return () => observer.disconnect();
    }, [chartInstance]);


    // Extract series names from renderOptions (or from `config` if available)
    const seriesList = (renderOptions.series || []) as Array<any>;

    // Initialize series visibility state once chart is loaded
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

        // Count how many series are currently visible
        const visibleCount = Object.values(visibleSeries).filter(Boolean).length;

        // If the series being toggled is currently visible and it's the last one, prevent toggling
        if (visibleSeries[seriesName] && visibleCount === 1) {
            toast.warning('You cannot hide the last visible series.');
            return;
        }

        // Proceed to toggle visibility
        chartInstance.dispatchAction({
            type: 'legendToggleSelect',
            name: seriesName
        });

        setVisibleSeries(prev => ({
            ...prev,
            [seriesName]: !prev[seriesName]
        }));
    };

    /*
     * Filters the yAxis in an ECharts option based on visibleAxis flags
     * @param {object} option - The full ECharts option object
     * @param {object} visibleAxis - Object with axis names as keys and boolean as values
     * @returns {object} - New ECharts option with filtered yAxis
     */
    function filterEChartsYAxis(
        option: EChartsOption,
        visibleAxis: Record<string, boolean>
    ): EChartsOption {

        if (!visibleAxis || Object.keys(visibleAxis).length === 0) {
            return option;
        }

        // normalize visibleAxis
        const normalizedVisibleAxis: Record<string, boolean> = {};
        Object.keys(visibleAxis).forEach(key => {
            normalizedVisibleAxis[key.trim()] = visibleAxis[key];
        });

        const newOption: EChartsOption = { ...option };
        if (!Array.isArray(newOption.yAxis)) {
            return newOption;
        }

        newOption.yAxis = newOption.yAxis.map((axis, index) => {
            const axisName = axis.name?.trim();

            if (!axisName) {
                return axis;
            }

            const normalizedAxisName = normalizeLabel(axisName);

            const matchingKeys = Object.keys(normalizedVisibleAxis).filter(key => {
                const normalizedKey = normalizeLabel(key);
                const isMatch = normalizedKey.includes(normalizedAxisName) || normalizedAxisName.includes(normalizedKey);
                return isMatch;
            });

            if (matchingKeys.length === 0) {
                return axis;
            }

            const shouldShow = matchingKeys.some(key => normalizedVisibleAxis[key] === true);

            return {
                ...axis,
                show: shouldShow
            };
        });

        return newOption;
    }

    /**
     * Normalizes a label by converting it to lowercase, removing parentheses and their contents, and replacing underscores, whitespace, and dashes with empty strings.
     * Finally, it trims the resulting string.
     * @param {string} label - The label to be normalized.
     * @returns {string} The normalized label.
     */
    function normalizeLabel(label: string): string {
        return label
            .toLowerCase()
            .replace(/\(.*?\)/g, '')
            .replace(/[_\s\-]/g, '')
            .trim();
    }

    renderOptions = useMemo(() => filterEChartsYAxis(renderOptions, visibleSeries) as EChartsOption, [visibleSeries]);

    /**
     * Handles exporting the chart data to an Excel file.
     * 
     * @param option - The ECharts option object.
     * @param isTimeSeries - (Optional) Whether the data is a time series.
     * @param enableConvertToFullDateTimes - (Optional) Whether to convert the x-axis data to full date times.
     * @param exportName - (Optional) The name of the exported file.
     */
    const handleExportDownload = async ({
        option,
        isTimeSeries = false,
        enableConvertToFullDateTimes = false,
        exportName = 'chart-data'
    }: {
        option: EChartsOption;
        isTimeSeries?: boolean;
        enableConvertToFullDateTimes?: boolean;
        exportName?: string;
    }) => {

        // Get the series data
        const series = option.series as Array<SeriesOption>;

        // Initialize the x-axis data and name
        let xAxisData: Array<any> = [];
        let xAxisName = 'Category';

        // If the data is a time series, extract the timestamps and format them
        if (isTimeSeries) {
            xAxisData = (series[0].data as Array<any>).map((item) => {
                const timestamp = item?.value?.[0];
                const date = new Date(timestamp);
                return format(date, 'dd-MM-yyyy HH:mm');
            });
            xAxisName = 'Time';
        } else {
            // If the data is not a time series, extract the x-axis data and name
            if (Array.isArray(option.xAxis)) {
                xAxisData = (option.xAxis[0] as any).data ?? [];
                xAxisName = option.xAxis[0]?.name ?? 'Category';
                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            } else if (typeof option.xAxis === 'object' && option.xAxis !== null) {
                xAxisData = (option.xAxis as any).data ?? [];
                xAxisName = option.xAxis.name ?? 'Category';
            }

            // If the data is not a time series and the x-axis data should be converted to full date times, convert it
            if (enableConvertToFullDateTimes) {
                xAxisData = convertToFullDateTimes(xAxisData);
            }
        }

        // Create an Excel workbook and worksheet
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Chart Data');

        // Add header row
        const headers = [xAxisName, ...series.map((s) => s.name)];
        worksheet.addRow(headers);

        // Add data rows
        xAxisData.forEach((category, index) => {
            const row = [
                category,
                ...series.map((s) => {
                    const val = isTimeSeries
                        ? (s.data as Array<any>)[index]?.value?.[1] ?? ''
                        : (s.data as Array<any>)[index] ?? '';
                    return typeof val === 'object' && val !== null ? JSON.stringify(val) : val;
                }),

            ];
            worksheet.addRow(row);
        });

        // Save the workbook to an Excel file
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `${exportName}-${format(new Date(), 'dd-MM-yyyy')}.xlsx`);
    }

    // State to track table visibility
    const [showTable, setShowTable] = useState(false);

    //export label config
    const locale = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
    const filename = `${METRIC_TYPE_LABELS[chartName as METRIC_TYPE]} (${siteName})-${locale}.xlsx`;

    /*
     * check if the chart type is line and the number of days is greater than 31
     * and the chart name is active power or string current
     * and the table is not visible
     * then show the alert message
     */
    if (
        numberOfDays > 31 &&
        (chartType === CHART_TYPE.LINE ||
            [METRIC_TYPE.ACTIVE_POWER, METRIC_TYPE.STRING_CURRENT].includes(chartName as METRIC_TYPE)) &&
        !showTable
    ) {
        return (
            <div className="w-full h-full relative flex flex-col px-4 pt-6">
                {/* Header Row */}
                <div className="w-full flex items-center justify-between mb-4 relative">
                    {/* Chart Name */}
                    <h2 className="absolute left-1/2 transform -translate-x-1/2 text-lg font-semibold text-gray-800 capitalize">
                        {METRIC_TYPE_LABELS[chartName as METRIC_TYPE]}
                    </h2>

                    {/* Action Buttons */}
                    <div className="flex ml-auto gap-1">
                        {/* View Table Button */}
                        <button
                            onClick={() => setShowTable(true)}
                            className="flex flex-col items-center relative group"
                            title="Data View"
                        >
                            <FileSpreadsheetIcon size={"18px"} className='text-blue-400  hover:text-blue-600' />
                            <span className="absolute -bottom-4 text-xs text-gray-600 group-hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
                                Data View
                            </span>
                        </button>

                        {/* Export Button */}
                        <button
                            onClick={() => handleExportDownload({
                                option: renderOptions,
                                exportName: filename,
                                isTimeSeries: config.isTimeSeries,
                                enableConvertToFullDateTimes: true
                            })}
                            className="flex flex-col items-center relative group"
                            title="Export"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 32 32"
                                className="w-6 h-6 text-blue-400  hover:text-blue-600 transition-colors"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M10 1v2h4V1h2v2h4V1h2v6H8V1h2zm-1 8h18v13H9V9zm2 2v9h14v-9H11z" />
                            </svg>
                            <span className="absolute -bottom-4 text-xs text-gray-600 group-hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
                                Export to Excel
                            </span>
                        </button>
                    </div>
                </div>


                {/* Alert */}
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

    /*
    * If the chart type is line and the number of days is greater than 31
    * and showTable is true, then show the table
    */
    if (numberOfDays > 31 &&
        (chartType === CHART_TYPE.LINE ||
            [METRIC_TYPE.ACTIVE_POWER,
            METRIC_TYPE.STRING_CURRENT]
                .includes(chartName as METRIC_TYPE))
        && showTable) {
        return (
            <DataViewTable
                option={renderOptions}
                height="45dvh"
                enableConvertToFullDateTimes
                exportName={chartName}
                closeDrawer={() => setShowTable(false)}
                enableTitle
                isTimeSeries={config.isTimeSeries}
            />
        );
    }

    // Render the chart
    return (
        <>
            <ReactECharts
                option={renderOptions}
                theme={theme}
                style={{ height: isDataViewOpen ? '100%' : '80%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
                notMerge={false}
                lazyUpdate={true}
                autoResize
                onChartReady={(_instance) => { setIsChartReady(true); setChartInstance(_instance); }}
            />

            {seriesList.length > 0 && !isDataViewOpen && (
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
                                const option = chartInstance.getOption();

                                if (!option || !option.series) {
                                    return null;
                                }

                                const chartSeries = option.series as Array<SeriesOption>;
                                const customColor =
                                    series.itemStyle?.color ||
                                    series.lineStyle?.color ||
                                    series.areaStyle?.color ||
                                    series.color;

                                const chartIndex = chartSeries.findIndex(s => s.name === series.name);
                                const colorPalette = (option.color || ['#000']) as Array<string>;
                                const wrappedIndex = chartIndex >= 0 ? chartIndex % colorPalette.length : 0;
                                const backgroundColor = customColor || colorPalette[wrappedIndex] || '#000';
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
                                                style={{ backgroundColor }}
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

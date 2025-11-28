import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart2, LineChart, Loader, SendHorizonal } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useIdleTimer } from 'react-idle-timer';
import { toast } from 'sonner';
import { DateRangeController } from '../common/DateRangerController';
import { IToggleGroup } from '../common/IToggleGroup';
import { Button } from '../ui/button';
import { ChartWrapper } from '../chart/ChartWrapper';
import { MetricsTabs } from './MetricsTabs';
import { CHART_TYPE, METRIC_TYPE, RANGE_TYPE, createPayloadFromState, rangeMap, transformData, useParameterComparisonMutation } from './AnalyticsConstants';
import type { AnalyticsPayload, Equipment } from './AnalyticsConstants';
import type { ToggleItem } from '../common/IToggleGroup';
import { Card, CardContent } from '@/components/ui/card';
import { useQueryFn } from '@/utils/common/queryUtils';
import { dropdownQuery, dropdownServices } from '@/integrations/Services/dropdownService';
import { ANALYTICS_QUERY, AnalyticsServices } from '@/integrations/Services/analyticsService';
import { useEquipmentMaps } from '@/hooks/useEquipmentMaps';
import { useFilteredEquipParamMap } from '@/hooks/useFilteredEquipParamMap';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { useDarkMode } from '@/hooks/useDarkMode';
import { getSelectedSiteId, getSelectedSiteName, saveSelectedSite } from '@/utils/siteStorage';

// All available metrics
const metrics = [
    { label: 'Daily Generation', value: METRIC_TYPE.DAILY_GENERATION },
    { label: 'Specific Yield', value: METRIC_TYPE.SPECIFIC_YIELD },
    { label: 'Inverter Efficiency', value: METRIC_TYPE.INVERTER_EFFICIENCY },
    { label: 'Active Power', value: METRIC_TYPE.ACTIVE_POWER },
    { label: 'CO2 Avoidance', value: METRIC_TYPE.CO2_AVOIDANCE },
    { label: 'DG PV Grid Management', value: METRIC_TYPE.DG_PV_GRID_MANAGEMENT },
    { label: 'Deemed Generation', value: METRIC_TYPE.DEEMED_GENERATION },
    { label: 'String Current', value: METRIC_TYPE.STRING_CURRENT },
    { label: 'Performance Ratio', value: METRIC_TYPE.PERFORMANCE_RATIO },
    { label: 'Inverter Yield Ranking', value: METRIC_TYPE.INVERTER_YIELD_RANKING },
    { label: 'Revenue Generation', value: METRIC_TYPE.REVENUE_GENERATION },
]

/**
 * Analytics page to display site performance data.
 * @description This component fetches data from the backend and displays it in a chart.
 * @returns {ReactElement} The Analytics component.
 */
export const Analytics = () => {

    // Idle timer to reload the page
    useIdleTimer({
        onIdle: () => {
            window.location.reload();
        },
        timeout: 3_00_000, // 5 minutes in milliseconds
        throttle: 500
    })

    // Analytics store to manage state
    const sites = useAnalyticsStore(state => state.sites);
    const setSites = useAnalyticsStore(state => state.setSites);

    const selectedSite = useAnalyticsStore(state => state.selectedSite);
    const setSelectedSite = useAnalyticsStore(state => state.setSelectedSite);

    const selectedMetric = useAnalyticsStore(state => state.selectedMetric);
    const setSelectedMetric = useAnalyticsStore(state => state.setSelectedMetric);

    const selectedEquipments = useAnalyticsStore(state => state.selectedEquipments);
    const setSelectedEquipments = useAnalyticsStore(state => state.setSelectedEquipments);

    const selectedParams = useAnalyticsStore(state => state.selectedParams);
    const setSelectedParams = useAnalyticsStore(state => state.setSelectedParams);

    const chartType = useAnalyticsStore(state => state.chartType);
    const setChartType = useAnalyticsStore(state => state.setChartType);

    const rangeType = useAnalyticsStore(state => state.rangeType);
    const setRangeType = useAnalyticsStore(state => state.setRangeType);

    const dateRange = useAnalyticsStore(state => state.dateRange);
    const setDateRange = useAnalyticsStore(state => state.setDateRange);


    // local state to manage data and loading
    const [chartData, setChartData] = useState<Array<any>>([]);

    const [isApplying, setIsApplying] = useState(false);

    // global state to manage dark mode
    const { darkMode } = useDarkMode();
    const [theme, setTheme] = useState(darkMode ? 'dark' : 'default');


    // useEffect to set the theme
    useEffect(() => {
        setTheme(darkMode ? 'dark' : 'default');
    }, [darkMode]);

    // useRef to check if the component has mounted
    const hasMounted = useRef(false);

    // useEffect to set the selected site
    useEffect(() => {
        if (!sites.length) return;

        const storedSiteId = getSelectedSiteId();
        if (storedSiteId) {
            const storedSite = sites.find((site) => site.siteId === storedSiteId);
            if (storedSite) {
                if (selectedSite !== storedSite.siteId.toString()) {
                    setSelectedSite(storedSite.siteId.toString());
                }
                if (storedSite.siteName !== getSelectedSiteName()) {
                    saveSelectedSite(storedSite.siteName, storedSite.siteId);
                }
                return;
            }
        }

        if (!selectedSite) {
            const fallback = sites[0];
            setSelectedSite(fallback.siteId.toString());
            saveSelectedSite(fallback.siteName, fallback.siteId);
        }
    }, [sites, selectedSite, setSelectedSite]);

    // useQuery to fetch site and equipment data from the backend 
    const { isLoading } = useQueryFn({
        queryKey: dropdownQuery.GET_SITE_DROPDOWN_BY_USERID,
        api: dropdownServices.FetchSiteDropdownByUserId,
        setState: setSites,
        id: sessionStorage.getItem('userId') as string
    });

    const { data: equipmentList } = useQueryFn({
        queryKey: dropdownQuery.GET_EQUIPMENT_DROPDOWN_BY_USERID,
        api: dropdownServices.FetchEquipmentDropdownBySiteId,
        id: selectedSite as string || null
    });

    // using custom hook to create maps for each equipment and parameter
    const { maps: equipMaps } = useEquipmentMaps(equipmentList, AnalyticsServices.fetchParamsUsingDataloggerId);
    const equipParamsMap = useFilteredEquipParamMap(equipMaps, selectedEquipments, selectedParams);

    // useEffect to check if all conditions are met and call handleApplyChange
    useEffect(() => {
        if (!hasMounted.current) {
            hasMounted.current = true;
            return;
        }

        const allConditionsMet =
            selectedSite &&
            selectedMetric &&
            equipmentList &&
            equipmentList.length > 0 &&
            dateRange.from &&
            dateRange.to;

        if (allConditionsMet) {
            handleApplyChange();
        }
    }, [
        selectedSite,
        selectedEquipments,
        equipmentList,
        rangeType,
        selectedMetric,
        dateRange
    ]);


    // toggle items
    const toggleItems: Array<ToggleItem> = [
        {
            value: CHART_TYPE.BAR,
            icon: <BarChart2 className="h-5 w-5" />,
            tooltip: "Bar Chart view",
        },
        {
            value: CHART_TYPE.LINE,
            icon: <LineChart className="h-5 w-5" />,
            tooltip: "Line Chart view",
        },
    ]

    // all mutations to get the chart data
    const totalActivePowerMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchTotalActivePower(payload);
        },
        mutationKey: [ANALYTICS_QUERY.GET_TOTAL_ACTIVE_POWER],
        onError: (error: any) => {
            console.error(error);
        },
    })

    const cummulativeGenerationMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchCummulativeGeneration(payload);
        },
        mutationKey: [ANALYTICS_QUERY.GET_CUMMULATIVE_GENERATION],
        onError: (error: any) => {
            console.error(error);
        },
    })

    const specificYieldMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchSpecificYield(payload);
        },
        mutationKey: [ANALYTICS_QUERY.GET_SPECIFIC_YIELD],
        onError: (error: any) => {
            console.error(error);
        },
    })

    const inverterEfficiencyMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchInverterEfficiency(payload);
        },
        mutationKey: [ANALYTICS_QUERY.GET_ENERGY_PERFORMANCE],
        onError: (error: any) => {
            console.error(error);
        }
    })

    const dvgPvDataMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchDgPvData(payload);
        },
        mutationKey: [ANALYTICS_QUERY.GET_DG_PV_DATA],
        onError: (error: any) => {
            console.error(error);
        }
    })

    const parameterComparisonMutation = useParameterComparisonMutation(ANALYTICS_QUERY.GET_PARAMETER_COMPARISON_DATA);

    const activePowerMutation = useParameterComparisonMutation(ANALYTICS_QUERY.GET_ACTIVE_POWER);

    const StringCurrentMutation = useParameterComparisonMutation(ANALYTICS_QUERY.GET_STRING_CURRENT);

    const co2DataMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchCo2Data(payload);
        }
        ,
        mutationKey: [ANALYTICS_QUERY.GET_CO2_DATA],
        onError: (error: any) => {
            console.error(error);
        }
    })

    const deemedGenerationMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchDeemedGeneration(payload);
        }
        ,
        mutationKey: [ANALYTICS_QUERY.GET_DEEMED_GENERATION],
        onError: (error: any) => {
            console.error(error);
        }
    })

    const performanceRatioMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchPerformanceRatio(payload);
        },
        mutationKey: [ANALYTICS_QUERY.GET_PERFORAMANCE_RATIO],
        onError: (error: any) => {
            console.error(error);
        }
    })

    const revenueGenerationMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchRevenueGenerationData(payload);
        }
        ,
        mutationKey: [ANALYTICS_QUERY.GET_REVENUE_GENERATION],
        onError: (error: any) => {
            console.error(error);
        }
    })

    const yieldRankingMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchYieldRanking(payload);
        }
        ,
        mutationKey: [ANALYTICS_QUERY.GET_YIELD_RANKING],
        onError: (error: any) => {
            console.error(error);
        }
    })


    // analytics api mapper
    function getAnalyticsApi(chosenMetrics: string, type: CHART_TYPE, timeperiod: string) {
        switch (chosenMetrics) {
            case METRIC_TYPE.DAILY_GENERATION:
                return type === CHART_TYPE.BAR ? cummulativeGenerationMutation.mutateAsync : totalActivePowerMutation.mutateAsync;
            case METRIC_TYPE.SPECIFIC_YIELD:
                return specificYieldMutation.mutateAsync;
            case METRIC_TYPE.INVERTER_EFFICIENCY:
                return inverterEfficiencyMutation.mutateAsync;
            case METRIC_TYPE.DG_PV_GRID_MANAGEMENT:
                return dvgPvDataMutation.mutateAsync;
            case METRIC_TYPE.ACTIVE_POWER:
                return activePowerMutation.mutateAsync;
            case METRIC_TYPE.PARAMETER_COMPARISON:
                return parameterComparisonMutation.mutateAsync;
            case METRIC_TYPE.CO2_AVOIDANCE:
                return co2DataMutation.mutateAsync;
            case METRIC_TYPE.DEEMED_GENERATION:
                return deemedGenerationMutation.mutateAsync;
            case METRIC_TYPE.PERFORMANCE_RATIO:
                return performanceRatioMutation.mutateAsync;
            case METRIC_TYPE.STRING_CURRENT:
                return StringCurrentMutation.mutateAsync;
            case METRIC_TYPE.REVENUE_GENERATION:
                return revenueGenerationMutation.mutateAsync;
            case METRIC_TYPE.INVERTER_YIELD_RANKING:
                return (timeperiod === RANGE_TYPE.MONTHLY || timeperiod === RANGE_TYPE.YEARLY)
                    ? yieldRankingMutation.mutateAsync
                    : specificYieldMutation.mutateAsync;
        }
    }

    // calculate number of days in the selected date range and memoize
    const numberOfDays = useMemo(() => dateRange.to!.getDate() - dateRange.from!.getDate() || 1, [dateRange]);

    /**
     * Applies the changes to the analytics chart.
     * @param {CHART_TYPE} [type] - The type of chart to view.
     * @returns {Promise<void>} - Resolves when the change is applied.
     */
    const handleApplyChange = async (type?: CHART_TYPE) => {
        // set loading state to true
        setIsApplying(true);
        // set chart type to view
        let chartTypeView = type ? type : chartType;

        // check if the selected metric is applicable for the selected range type
        if ((selectedMetric === METRIC_TYPE.ACTIVE_POWER ||
            selectedMetric === METRIC_TYPE.STRING_CURRENT)
            && (rangeType === RANGE_TYPE.MONTHLY || rangeType === RANGE_TYPE.YEARLY)
        ) {
            toast.warning('The selected range type is not applicable for this metric');
            setIsApplying(false);
            return
        }

        try {
            // create payload
            const payload = createPayloadFromState({
                dateRange,
                selectedSite,
                sites,
                equipmentList,
                selectedEquipments,
                selectedMetric,
                selectedParams,
                rangeType,
                categoryToParamsMap: equipMaps.categoryToParamsMap
            });

            // check if payload is null and return
            if (!payload) return;

            // check if the selected metric is applicable for the bar chart
            const isBarChartWithCustomMetric = chartTypeView === CHART_TYPE.BAR &&
                [
                    METRIC_TYPE.DAILY_GENERATION,
                    METRIC_TYPE.SPECIFIC_YIELD,
                    METRIC_TYPE.INVERTER_EFFICIENCY,
                    METRIC_TYPE.DG_PV_GRID_MANAGEMENT,
                    METRIC_TYPE.DEEMED_GENERATION
                ].includes(selectedMetric as METRIC_TYPE);

            // array of metrics that are applicable to skip the range change
            const skipChange = ![
                METRIC_TYPE.CO2_AVOIDANCE,
                METRIC_TYPE.ACTIVE_POWER,
                METRIC_TYPE.PERFORMANCE_RATIO,
                METRIC_TYPE.REVENUE_GENERATION,
            ].includes(selectedMetric as METRIC_TYPE);

            // skip the range change
            if (skipChange) {
                payload.range = isBarChartWithCustomMetric && payload.range === rangeMap[RANGE_TYPE.DAILY] ? RANGE_TYPE.CUSTOM : payload.range;
            }

            // check if the selected metric is applicable for the line chart
            if ([METRIC_TYPE.SPECIFIC_YIELD].includes(selectedMetric as METRIC_TYPE)
                && chartTypeView === CHART_TYPE.LINE && ![RANGE_TYPE.MONTHLY, RANGE_TYPE.YEARLY].includes(rangeType)) {
                payload.range = "daily";
            }


            if ([
                METRIC_TYPE.INVERTER_EFFICIENCY,
                METRIC_TYPE.DG_PV_GRID_MANAGEMENT,
                METRIC_TYPE.DEEMED_GENERATION
            ].includes(selectedMetric as METRIC_TYPE)
                && chartTypeView === CHART_TYPE.LINE &&
                [RANGE_TYPE.DAILY,
                RANGE_TYPE.LAST_7_DAYS,
                RANGE_TYPE.LAST_30_DAYS,
                RANGE_TYPE.THIS_MONTH,
                RANGE_TYPE.WEEKLY,
                RANGE_TYPE.CUSTOM].includes(rangeType)
            ) {
                payload.range = "daily";
            }


            if ([
                METRIC_TYPE.INVERTER_YIELD_RANKING
            ].includes(selectedMetric as METRIC_TYPE)
                &&
                [RANGE_TYPE.DAILY,
                RANGE_TYPE.LAST_7_DAYS,
                RANGE_TYPE.LAST_30_DAYS,
                RANGE_TYPE.THIS_MONTH,
                RANGE_TYPE.WEEKLY,
                RANGE_TYPE.CUSTOM].includes(rangeType)
            ) {
                payload.range = "daily";
            }


            // check if the selected metric is applicable for the bar chart
            if ([
                METRIC_TYPE.INVERTER_EFFICIENCY,
                METRIC_TYPE.DG_PV_GRID_MANAGEMENT,
                METRIC_TYPE.DAILY_GENERATION,
                METRIC_TYPE.SPECIFIC_YIELD,
                METRIC_TYPE.PERFORMANCE_RATIO, 
            ]
                .includes(selectedMetric as METRIC_TYPE)
                && [RANGE_TYPE.MONTHLY, RANGE_TYPE.YEARLY].includes(rangeType) && chartTypeView !== CHART_TYPE.BAR) {
                setChartType(CHART_TYPE.BAR)
                chartTypeView = CHART_TYPE.BAR
            }

            // get analytics api
            const analyticsApi = getAnalyticsApi(selectedMetric, chartTypeView, payload.timeperiod);

            // check if payload is null or analytics api is null or selected metric is null and return
            if (payload.siteId !== Number(selectedSite) || !analyticsApi || !selectedMetric) return;

            setIsApplying(true);

            // call analytics api
            let data = await analyticsApi(payload);

            // transform data
            data = transformData({ data, metric: selectedMetric, equipmentList });

            // set chart data
            setChartData(data);
        } catch (error: any) {
            // handle error and log
            setChartData([]);
            console.error(error);
        } finally {
            // set loading state to false after the change is applied
            setIsApplying(false)
        }
    };

    /**
     * Updates the selected site and resets selected equipments.
     * Also saves the selected site to session storage for persistence across pages.
     *
     * @param {string} siteId - The ID of the site to be selected.
     */
    function handleSiteChange(siteId: string) {
        const siteName = sites.find((site) => site.siteId === +siteId)?.siteName || "";
        saveSelectedSite(siteName, +siteId);
        setSelectedSite(siteId);
        setSelectedEquipments([]);
        setSelectedMetric(METRIC_TYPE.DAILY_GENERATION);
    }

    /**
     * Handles the change of chart type and applies the new type.
     *
     * @param {CHART_TYPE} type - The selected chart type, either line or bar.
     */
    function handleChatTypeChange(type: CHART_TYPE) {
        handleApplyChange(type);
        setChartType(type);
    }

    /**
     * Handles the change of metric and resets selected equipments.
     *
     * @param {METRIC_TYPE} metric - The selected metric, one of the keys in METRIC_TYPE.
     */
    function handleMetricChange(metric: METRIC_TYPE) {
        // set selected metric
        setSelectedMetric(metric);

        // array of metrics that are applicable to get inverters
        const getInvertersMetric = [METRIC_TYPE.INVERTER_EFFICIENCY, METRIC_TYPE.ACTIVE_POWER];

        // set selected equipments based on metric
        if (getInvertersMetric.includes(metric)) {
            setSelectedEquipments(equipmentList.filter((e: Equipment) => [
                'String Inverter',
                'Central Inverter',
            ].includes(e.equipmentCategory)).map((e: Equipment) => e.displayName));
        } else if (metric === METRIC_TYPE.STRING_CURRENT) {
            setSelectedEquipments([equipmentList.filter((e: Equipment) => [
                'String Inverter',
                'Central Inverter',
            ].includes(e.equipmentCategory)).map((e: Equipment) => e.displayName)[0]]);
        }
        // set chart type for inverter yield ranking 
        else if (metric === METRIC_TYPE.INVERTER_YIELD_RANKING) {
            setChartType(CHART_TYPE.BAR_RACE);
        }

        // set chart type for bar chart
        if (chartType === CHART_TYPE.BAR_RACE) {
            setChartType(CHART_TYPE.BAR);
        }

        // reset chart data
        setChartData([]);
    }


    // check if loading and return a loader
    if (isLoading) {
        return (<div className="pt-4 flex flex-col md:flex-row gap-2 h-full w-full items-center justify-center">
            <Loader className='animate-spin' size={50} color='#3b82f6' />
        </div>);
    };

    // array of metrics that are not applicable to toggle
    const disbaleToggoleForMetrics = [
        METRIC_TYPE.ACTIVE_POWER,
        METRIC_TYPE.CO2_AVOIDANCE,
        METRIC_TYPE.PERFORMANCE_RATIO,
        METRIC_TYPE.REVENUE_GENERATION,
        METRIC_TYPE.INVERTER_YIELD_RANKING,
        METRIC_TYPE.STRING_CURRENT,
        METRIC_TYPE.ACTIVE_POWER
    ]

    // array of range types that are not applicable to toggle
    const disableToggleForRange = [
        RANGE_TYPE.MONTHLY,
        RANGE_TYPE.YEARLY
    ]

    // compute disable toggle based on range, metric and number of days
    const disableToggle = isApplying || disableToggleForRange.includes(rangeType) ||
        disbaleToggoleForMetrics.includes(selectedMetric as METRIC_TYPE) ||
        selectedMetric === METRIC_TYPE.PARAMETER_COMPARISON ||
        (disableToggleForRange.includes(rangeType) && selectedMetric === METRIC_TYPE.DAILY_GENERATION) ||
        numberOfDays >= 30;

    // render the component
    return (
        <div className="pt-4 flex flex-col md:flex-row gap-4 h-full w-full overflow-hidden">
            {/* Left Panel */}
            <Card className="w-full md:w-1/4 h-fit md:h-full flex shadow-md border border-muted-foreground/10 dark:border-muted-foreground/20 bg-white dark:bg-gray-900">
                <CardContent className="w-full p-2 overflow-y-auto max-h-[80vh] md:max-h-none">
                    <div
                        className={`border rounded-lg p-2 flex flex-col bg-muted/10 dark:bg-gray-800/70 ${isApplying ? "opacity-60 pointer-events-none" : ""
                            }`}
                    >
                        <MetricsTabs
                            // Site Related props
                            sites={sites}
                            selectedSite={selectedSite as unknown as number}
                            onSiteChange={handleSiteChange}
                            // Metric Related props
                            metrics={metrics}
                            selectedMetric={selectedMetric}
                            onMetricChange={handleMetricChange}
                            // Equipment Related props
                            equipmentList={equipmentList}
                            selectedEquipments={selectedEquipments}
                            setSelectedEquipments={setSelectedEquipments}
                            // Parameter Related props
                            selectedParams={selectedParams}
                            setSelectedParams={setSelectedParams}
                            // Map and Data fetching Related props
                            equipMaps={
                                equipMaps
                            }
                            isApplying={isApplying}
                            handleApplyChange={handleApplyChange}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Right Panel */}
            <Card className="w-full md:w-3/4 h-full flex shadow-md border border-muted-foreground/10 dark:border-muted-foreground/20 bg-white dark:bg-gray-900">
                <CardContent className="w-full p-2 flex flex-col overflow-hidden">
                    <div className="border rounded-lg p-2 flex flex-col bg-muted/10 dark:bg-[#100c2a] h-full">
                        {/* Top Controls */}
                        <div className="flex flex-col md:flex-row gap-3 md:gap-2 items-start md:items-center justify-between mb-2">
                            <IToggleGroup
                                items={toggleItems}
                                value={chartType}
                                onChange={(val) => handleChatTypeChange(val as CHART_TYPE)}
                                disabled={disableToggle}
                            />

                            <DateRangeController
                                key={"date-range"}
                                value={dateRange}
                                range={rangeType}
                                onChange={setDateRange}
                                onRangeTypeChange={setRangeType}
                                disabled={isApplying}
                                ItemsDisabled={{
                                    disablePrevious: false,
                                    disableNext: false,
                                    disablePreset: false,
                                    disableCustom: false,
                                }}
                            />

                            <div className="w-full md:w-auto">
                                <Button
                                    id='applyBtn'
                                    variant="default"
                                    className={`
                                        invisible
                                        w-full md:w-auto flex items-center justify-center
                                        transition-all duration-300 ease-in-out
                                        ${selectedMetric === METRIC_TYPE.PARAMETER_COMPARISON
                                            ? "opacity-0 scale-95 pointer-events-none bg-white text-black dark:bg-gray-700 dark:text-gray-300"
                                            : "opacity-100 scale-100 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                                        }
                                        gap-2 px-4 py-2 text-sm font-semibold shadow-sm
                                    `}
                                    onClick={handleApplyChange as any}
                                    disabled={
                                        isApplying ||
                                        selectedMetric === METRIC_TYPE.PARAMETER_COMPARISON
                                    }
                                >
                                    <span className="flex items-center gap-2 justify-center">
                                        {isApplying ? (
                                            <Loader className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <SendHorizonal className="h-4 w-4" />
                                        )}
                                        <span>{isApplying ? "Applying..." : "Apply Changes"}</span>
                                    </span>
                                </Button>
                            </div>
                        </div>

                        {/* Chart Section */}
                        <div className="flex-1 p-2 md:p-4 overflow-auto min-h-[40dvh] relative">
                            {isApplying ? (
                                <div className="flex items-center justify-center flex-1 h-full">
                                    <Loader
                                        className="animate-spin"
                                        size={50}
                                        color="#3b82f6"
                                    />
                                </div>
                            ) : (
                                <ChartWrapper
                                    key={`${selectedMetric}-${chartType}-${rangeType}-${JSON.stringify(
                                        selectedParams
                                    )}`}
                                    siteName={sites.find((site) => site.siteId === +selectedSite!)?.siteName || ""}
                                    theme={theme}
                                    chartName={selectedMetric}
                                    data={chartData}
                                    dateRange={dateRange}
                                    chartType={chartType}
                                    rangeType={rangeType}
                                    equipMaps={equipMaps}
                                    axisMap={equipParamsMap}
                                    selectedParams={selectedParams}
                                    selectedEquipments={selectedEquipments}
                                />
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>

    );
};
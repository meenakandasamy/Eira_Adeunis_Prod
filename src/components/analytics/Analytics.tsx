import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart2, LineChart, Loader, SendHorizonal } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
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
import { useIdleTimer } from '@/hooks/useIdleTimer'


const metrics = [
    { label: 'Daily Generation', value: METRIC_TYPE.DAILY_GENERATION },
    { label: 'Specific Yield', value: METRIC_TYPE.SPECIFIC_YIELD },
    { label: 'Inverter Performance', value: METRIC_TYPE.INVERTER_PERFORMANCE },
    { label: 'Active Power', value: METRIC_TYPE.ACTIVE_POWER },
    { label: 'CO2 Avoidance', value: METRIC_TYPE.CO2_AVOIDANCE },
    { label: 'DG PV Grid Management', value: METRIC_TYPE.DG_PV_GRID_MANAGEMENT },
    { label: 'Deemed Generation', value: METRIC_TYPE.DEEMED_GENERATION },
    { label: 'String Current', value: METRIC_TYPE.STRING_CURRENT },
    { label: 'Performance Ratio', value: METRIC_TYPE.PERFORMANCE_RATIO },
    { label: 'Inverter Yield Ranking', value: METRIC_TYPE.INVERTER_YIELD_RANKING },
    { label: 'Revenue Generation', value: METRIC_TYPE.REVENUE_GENERATION },
    // { label: 'Specific Yield - Heatmap', value: METRIC_TYPE.SpecificYieldHeatmap },
    // { label: 'Specific Yield vs Irradiation', value: METRIC_TYPE.SpecificYieldVsIrradiation },
    // { label: 'Actual vs Expected', value: METRIC_TYPE.ActualVsExpected },
    // { label: 'Fuel Consumption', value: METRIC_TYPE.FuelConsumption },
    // { label: 'Capacity Utilization Factor', value: METRIC_TYPE.CapacityUtilizationFactor },
    // { label: 'Deemed Generation', value: METRIC_TYPE.DeemedGeneration },
    // { label: 'Set Point', value: METRIC_TYPE.SetPoint },
    // { label: 'String Current - Heatmap', value: METRIC_TYPE.StringCurrentHeatmap },
    // { label: 'String Current - Average', value: METRIC_TYPE.StringCurrentAverage },
    // { label: 'Expected Deviation', value: METRIC_TYPE.ExpectedDeviation },
    // { label: 'Export Total Energy', value: METRIC_TYPE.ExportTotalEnergy },
    // { label: 'Daily Generation TEB', value: METRIC_TYPE.DailyGenerationTEB },
]


/**
 * Analytics page to display site performance data.
 * @description This component fetches data from the backend and displays it in a chart.
 * @returns {ReactElement} The Analytics component.
 */
export const Analytics = () => {

    // useIdleTimer({
    //     onIdle: () => {
    //         window.location.reload();
    //     },
    // })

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


    const [chartData, setChartData] = useState<Array<any>>([]);

    const [isApplying, setIsApplying] = useState(false);

    const { darkMode } = useDarkMode();
    const [theme, setTheme] = useState(darkMode ? 'dark' : 'default');


    useEffect(() => {
        setTheme(darkMode ? 'dark' : 'default');
    }, [darkMode]);

    const hasMounted = useRef(false);

    useEffect(() => {
        const savedSiteId = localStorage.getItem('selectedSiteId');

        if (savedSiteId) {
            setSelectedSite(savedSiteId);
        } else if (!selectedSite && sites.length > 0) {
            setSelectedSite(sites[0].siteId.toString());
        }
    }, [sites, selectedSite, setSelectedSite])


    useEffect(() => {
        if (hasMounted.current) {
            if (dateRange.from && dateRange.to) {
                handleApplyChange();
            }
        } else {
            hasMounted.current = true;
        }
    }, [dateRange, rangeType]);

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

    const { maps: equipMaps, loading: equipMapLoading } = useEquipmentMaps(equipmentList, AnalyticsServices.fetchParamsUsingDataloggerId);
    const equipParamsMap = useFilteredEquipParamMap(equipMaps, selectedEquipments, selectedParams);

    useEffect(() => {
        if (selectedSite && equipmentList && equipmentList.length > 0) {
            handleApplyChange();
        }
    }, [selectedSite, equipmentList, rangeType]);

    useEffect(() => {
        handleApplyChange();
    }, [selectedMetric]);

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

    const energyPerformanceMutation = useMutation({
        mutationFn: (payload: AnalyticsPayload) => {
            return AnalyticsServices.fetchEnergyPerformance(payload);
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


    // analytics api mapper
    function getAnalyticsApi(chosenMetrics: string, type: CHART_TYPE, _timeperiod: string) {
        switch (chosenMetrics) {
            case METRIC_TYPE.DAILY_GENERATION:
                return type === CHART_TYPE.BAR ? cummulativeGenerationMutation.mutateAsync : totalActivePowerMutation.mutateAsync;
            case METRIC_TYPE.SPECIFIC_YIELD:
                return specificYieldMutation.mutateAsync;
            case METRIC_TYPE.INVERTER_PERFORMANCE:
                return energyPerformanceMutation.mutateAsync;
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
                return specificYieldMutation.mutateAsync;
        }
    }

    const numberOfDays = useMemo(() => dateRange.to!.getDate() - dateRange.from!.getDate() || 1, [dateRange]);

    const handleApplyChange = async (type?: CHART_TYPE) => {
        const chartTypeView = type ? type : chartType;

        try {
            const payload = createPayloadFromState({
                dateRange,
                selectedSite,
                sites,
                equipmentList,
                selectedEquipments,
                selectedMetric,
                selectedParams,
                rangeType,
                categoryToParamsMap: equipMaps?.categoryToParamsMap as Record<string, Array<string>>
            });

            if (!payload) return;
            console.log(payload, equipMaps, equipmentList);

            const analyticsApi = getAnalyticsApi(selectedMetric as string, chartTypeView, payload.timeperiod);

            if (payload.siteId !== Number(selectedSite) || !analyticsApi || !selectedMetric) return;

            const isBarChartWithCustomMetric = chartTypeView === CHART_TYPE.BAR &&
                [
                    METRIC_TYPE.DAILY_GENERATION,
                    METRIC_TYPE.SPECIFIC_YIELD,
                    METRIC_TYPE.INVERTER_PERFORMANCE,
                    METRIC_TYPE.DG_PV_GRID_MANAGEMENT,
                    METRIC_TYPE.DEEMED_GENERATION
                ].includes(selectedMetric as METRIC_TYPE);

            const skipChange = ![
                METRIC_TYPE.CO2_AVOIDANCE,
                METRIC_TYPE.ACTIVE_POWER,
                METRIC_TYPE.PERFORMANCE_RATIO,
                METRIC_TYPE.REVENUE_GENERATION,
                METRIC_TYPE.INVERTER_YIELD_RANKING
            ].includes(selectedMetric as METRIC_TYPE);

            if (skipChange) {
                payload.range = isBarChartWithCustomMetric && payload.range === rangeMap[RANGE_TYPE.DAILY] ? RANGE_TYPE.CUSTOM : payload.range;
            }

            if ([METRIC_TYPE.SPECIFIC_YIELD].includes(selectedMetric as METRIC_TYPE)
                && chartTypeView === CHART_TYPE.LINE) {
                payload.range = "daily";
            }


            if ([
                METRIC_TYPE.INVERTER_PERFORMANCE,
                METRIC_TYPE.DG_PV_GRID_MANAGEMENT].includes(selectedMetric as METRIC_TYPE)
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
                METRIC_TYPE.INVERTER_PERFORMANCE,
                METRIC_TYPE.DG_PV_GRID_MANAGEMENT]
                .includes(selectedMetric as METRIC_TYPE)
                && [RANGE_TYPE.MONTHLY, RANGE_TYPE.YEARLY].includes(rangeType) && chartTypeView !== CHART_TYPE.BAR) {
                setChartType(CHART_TYPE.BAR)
            }


            setIsApplying(true);
            let data = await analyticsApi(payload);

            data = transformData({ data, metric: selectedMetric, equipmentList });

            setChartData(data);
        } catch (error: any) {
            console.error(error);
        } finally {
            setIsApplying(false)
        }
    };

    /**
     * Updates the selected site and resets selected equipments.
     * Also saves the selected site to localStorage for persistence across pages.
     *
     * @param {string} siteId - The ID of the site to be selected.
     */
    function handleSiteChange(siteId: string) {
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
        setSelectedMetric(metric);

        const getInvertersMetric = [METRIC_TYPE.INVERTER_PERFORMANCE, METRIC_TYPE.ACTIVE_POWER];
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
        } else if (metric === METRIC_TYPE.INVERTER_YIELD_RANKING) {
            setChartType(CHART_TYPE.BAR_RACE);
        }

        if (chartType === CHART_TYPE.BAR_RACE) {
            setChartType(CHART_TYPE.BAR);
        }
        setChartData([]);
    }


    if (isLoading) {
        return (<div className="pt-4 flex flex-col md:flex-row gap-2 h-full w-full items-center justify-center">
            <Loader className='animate-spin' size={50} color='#3b82f6' />
        </div>);
    };

    const disbaleToggoleForMetrics = [
        METRIC_TYPE.ACTIVE_POWER,
        METRIC_TYPE.CO2_AVOIDANCE,
        METRIC_TYPE.PERFORMANCE_RATIO,
        METRIC_TYPE.REVENUE_GENERATION,
        METRIC_TYPE.INVERTER_YIELD_RANKING,
        METRIC_TYPE.STRING_CURRENT,
        METRIC_TYPE.ACTIVE_POWER
    ]

    const disableToggleForRange = [
        RANGE_TYPE.LAST_30_DAYS,
        RANGE_TYPE.THIS_MONTH,
        RANGE_TYPE.MONTHLY,
        RANGE_TYPE.YEARLY
    ]

    const disableToggle = isApplying || disableToggleForRange.includes(rangeType) ||
        disbaleToggoleForMetrics.includes(selectedMetric as METRIC_TYPE) ||
        selectedMetric === METRIC_TYPE.PARAMETER_COMPARISON ||
        (disableToggleForRange.includes(rangeType) && selectedMetric === METRIC_TYPE.DAILY_GENERATION) ||
        numberOfDays >= 30;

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
                            selectedMetric={selectedMetric as string}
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
                                equipMaps || {
                                    catgoryAndEquipmap: {},
                                    dataloggerIdToParamsMap: {},
                                    dataloggerIdToequipMap: {},
                                    categoryToParamsMap: {},
                                }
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
                            {isApplying && equipMapLoading ? (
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
                                    theme={theme}
                                    chartName={selectedMetric}
                                    data={chartData}
                                    dateRange={dateRange}
                                    chartType={chartType}
                                    rangeType={rangeType}
                                    axisMap={equipParamsMap}
                                    selectedParams={selectedParams}
                                />
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>

    );
};
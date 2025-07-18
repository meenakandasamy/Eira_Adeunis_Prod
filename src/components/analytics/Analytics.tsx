import { useEffect, useRef, useState } from 'react';
import { BarChart2, LineChart, Loader, SendHorizonal } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { DateRangeController } from '../common/DateRangerController';
import { IToggleGroup } from '../common/IToggleGroup';
import { Button } from '../ui/button';
import { ChartWrapper } from '../chart/ChartWrapper';
import { MetricsTabs } from './MetricsTabs';
import { CHART_TYPE, METRIC_TYPE, RANGE_TYPE, createPayloadFromState, transformData } from './AnalyticsConstants';
import type { AnalyticsPayload, Site } from './AnalyticsConstants';
import type { ToggleItem } from '../common/IToggleGroup';
import type { DateRange } from 'react-day-picker';
import { Card, CardContent } from '@/components/ui/card';
import { useQueryFn } from '@/utils/common/queryUtils';
import { dropdownQuery, dropdownServices } from '@/integrations/Services/dropdownService';
import { ANALYTICS_QUERY, AnalyticsServices } from '@/integrations/Services/analyticsService';


const metrics = [
    { label: 'Daily Generation', value: METRIC_TYPE.DAILY_GENERATION },
    { label: 'Specific Yield', value: METRIC_TYPE.SPECIFIC_YIELD },
    // { label: 'Specific Yield - Heatmap', value: METRIC_TYPE.SpecificYieldHeatmap },
    // { label: 'Specific Yield vs Irradiation', value: METRIC_TYPE.SpecificYieldVsIrradiation },
    { label: 'Energy Performance', value: METRIC_TYPE.ENERGY_PERFORMANCE },
    // { label: 'Actual vs Expected', value: METRIC_TYPE.ActualVsExpected },
    // { label: 'CO2 Avoidance', value: METRIC_TYPE.CO2Avoidance },
    { label: 'DG PV Grid Management', value: METRIC_TYPE.DG_PV_GRID_MANAGEMENT },
    // { label: 'Fuel Consumption', value: METRIC_TYPE.FuelConsumption },
    // { label: 'Capacity Utilization Factor', value: METRIC_TYPE.CapacityUtilizationFactor },
    // { label: 'Deemed Generation', value: METRIC_TYPE.DeemedGeneration },
    // { label: 'Set Point', value: METRIC_TYPE.SetPoint },
    // { label: 'String Current', value: METRIC_TYPE.StringCurrent },
    // { label: 'String Current - Heatmap', value: METRIC_TYPE.StringCurrentHeatmap },
    // { label: 'String Current - Average', value: METRIC_TYPE.StringCurrentAverage },
    // { label: 'Active Power', value: METRIC_TYPE.ActivePower },
    // { label: 'Performance Ratio', value: METRIC_TYPE.PerformanceRatio },
    // { label: 'Expected Deviation', value: METRIC_TYPE.ExpectedDeviation },
    // { label: 'Revenue Generation', value: METRIC_TYPE.RevenueGeneration },
    // { label: 'Export Total Energy', value: METRIC_TYPE.ExportTotalEnergy },
    // { label: 'Daily Generation TEB', value: METRIC_TYPE.DailyGenerationTEB },
]


/**
 * Analytics component displays a left panel with a metrics selector and a right panel with a chart placeholder.
 * The metrics selector is implemented using the MetricsTabs component.
 * The chart placeholder is implemented using a gray background with a centered text.
 * The size of the left panel is 25% of the screen width and the right panel takes the remaining space.
 */
export const Analytics = () => {
    const [sites, setSites] = useState<Array<Site>>([]);
    const [selectedSite, setSelectedSite] = useState<string | null>(null);
    const [selectedMetric, setSelectedMetric] = useState<string | null>(metrics[0].value);
    const [selectedEquipments, setSelectedEquipments] = useState<Array<string>>([]);
    const [chartType, setChartType] = useState<CHART_TYPE>(CHART_TYPE.LINE);
    const [rangeType, setRangeType] = useState<RANGE_TYPE>(RANGE_TYPE.DAILY);

    const [chartData, setChartData] = useState<Array<any>>([]);

    const [dateRange, setDateRange] = useState<DateRange>({
        from: new Date(),
        to: new Date(),
    })

    const [isApplying, setIsApplying] = useState(false);

    const hasMounted = useRef(false);

    useEffect(() => {
        setSelectedSite(sites[0]?.siteId as unknown as string);
    }, [sites]);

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
            value: CHART_TYPE.LINE,
            icon: <LineChart className="h-5 w-5" />,
            tooltip: "Line Chart view",
        },
        {
            value: CHART_TYPE.BAR,
            icon: <BarChart2 className="h-5 w-5" />,
            tooltip: "Bar Chart view",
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

    // analytics api mapper
    function getAnalyticsApi(chosenMetrics: string, type: CHART_TYPE, timeperiod: string) {
        switch (chosenMetrics) {
            case METRIC_TYPE.DAILY_GENERATION:
                return type === CHART_TYPE.BAR ? cummulativeGenerationMutation.mutateAsync : totalActivePowerMutation.mutateAsync;
            case METRIC_TYPE.SPECIFIC_YIELD:
                return specificYieldMutation.mutateAsync;
        }
    }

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
                rangeType
            });

            if (!payload) return;

            const analyticsApi = getAnalyticsApi(selectedMetric as string, chartTypeView, payload.timeperiod);

            if (payload.siteId !== Number(selectedSite) || !analyticsApi) return;

            if (
                chartTypeView === CHART_TYPE.BAR && selectedMetric === METRIC_TYPE.DAILY_GENERATION
            ) {
                payload.range = "custom"
            } else if (chartTypeView === CHART_TYPE.BAR && selectedMetric === METRIC_TYPE.SPECIFIC_YIELD) {
                payload.range = "custom"
            } else {
                payload.range = "daily"
            }


            setIsApplying(true);
            let data = await analyticsApi(payload);

            data = transformData({ data, metric: selectedMetric as string, equipmentList });

            setChartData(data);
        } catch (error: any) {
            console.error(error);
        } finally {
            setIsApplying(false)
        }
    };

    function handleSiteChange(siteId: string) {
        setSelectedSite(siteId);
        setSelectedEquipments([]);
    }

    function handleChatTypeChange(type: CHART_TYPE) {
        handleApplyChange(type);
        setChartType(type);
    }

    if (isLoading) {
        return (<div className="pt-4 flex flex-col md:flex-row gap-2 h-full w-full items-center justify-center">
            <Loader className='animate-spin' size={50} color='#3b82f6' />
        </div>);
    };

    return (
        <div className="pt-4 flex flex-col md:flex-row gap-2 h-full">
            {/* Left Panel */}
            <Card className="flex-[25%] h-full flex shadow-md border border-muted-foreground/10">
                <CardContent className="flex-1 flex flex-col p-2">
                    <div className="flex-1 border rounded-lg p-2 flex flex-col bg-muted/10">
                        <MetricsTabs
                            sites={sites}
                            selectedSite={selectedSite as unknown as number}
                            metrics={metrics}
                            selectedMetric={selectedMetric as string}
                            equipmentList={equipmentList}
                            selectedEquipments={selectedEquipments}
                            setSelectedEquipments={setSelectedEquipments}
                            onSiteChange={handleSiteChange}
                            onMetricChange={setSelectedMetric}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Right Panel */}
            <Card className="flex-[80%] h-full flex shadow-md border border-muted-foreground/10">
                <CardContent className="flex-1 flex flex-col p-2">
                    <div className="flex-1 border rounded-lg p-2 flex flex-col bg-muted/10">
                        <div className="flex items-center justify-between">
                            <IToggleGroup
                                items={toggleItems}
                                value={chartType}
                                onChange={(val) => handleChatTypeChange(val as CHART_TYPE)}
                            />

                            <DateRangeController value={dateRange} range={rangeType} onChange={setDateRange} onRangeTypeChange={setRangeType} />

                            <Button
                                variant="default"
                                className="gap-2 px-4 py-2 text-sm font-semibold shadow-sm min-w-[160px] bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={() => handleApplyChange}
                                disabled={isApplying}
                            >
                                <span className="flex items-center gap-2 justify-center">
                                    {isApplying ? (
                                        <Loader className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <SendHorizonal className="h-4 w-4" />
                                    )}
                                    <span>
                                        {isApplying ? "Applying..." : "Apply Changes"}
                                    </span>
                                </span>
                            </Button>
                        </div>
                        <div className='flex-1 p-4'>
                            <ChartWrapper chartName={selectedMetric} data={chartData} chartType={chartType} rangeType={rangeType} />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

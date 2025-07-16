import { useEffect, useRef, useState } from 'react';
import { BarChart2, LineChart, Loader, SendHorizonal } from 'lucide-react';
import { format } from 'date-fns';
import { useMutation } from '@tanstack/react-query';
import { DateRangeController } from '../common/DateRangerController';
import { IToggleGroup } from '../common/IToggleGroup';
import { Button } from '../ui/button';
import { ChartWrapper } from '../chart/ChartWrapper';
import { MetricsTabs } from './MetricsTabs';
import type { Equipment } from './MetricsTabs';
import type { RangeType } from '../common/DateRangerController';
import type { ToggleItem } from '../common/IToggleGroup';
import type { DateRange } from 'react-day-picker';
import { Card, CardContent } from '@/components/ui/card';
import { useQueryFn } from '@/utils/common/queryUtils';
import { dropdownQuery, dropdownServices } from '@/integrations/Services/dropdownService';
import { ANALYTICS_QUERY, AnalyticsServices } from '@/integrations/Services/analyticsService';

interface Site {
    siteId: number;
    siteName: string;
    energyGenBasedOn: number;
    siteFrequency: number | null;
    installationCapacity: number;
    latitude: string;
    longitude: string;
    sldImagePath: string | null;
    domain: string;
    energyFlag: number;
}

export type AnalyticsPayload = {
    fromDate: string;
    toDate: string;
    siteId: number;
    domain: string;
    capacity: number;
    energyGenBasedOn: number;
    equipmentIds: Array<number>;
    parameters: Array<string | null>;
    range: 'daily' | 'custom' | 'yearly' | 'yearlyCum';
    timeperiod: RangeType;
    energyFlag: number;
    intervalMins: number;
    GraphType: string;
};

enum ChartType {
    Bar = "bar",
    Line = "line",
}

export enum MetricType {
    DailyGeneration = 'daily_generation',
    SpecificYield = 'specific_yield',
    SpecificYieldHeatmap = 'specific_yield_heatmap',
    SpecificYieldVsIrradiation = 'specific_yield_vs_irradiation',
    EnergyPerformance = 'energy_performance',
    ActualVsExpected = 'ActualVsExcepted',
    CO2Avoidance = 'co2_avoidance',
    DGPVGridManagement = 'dgpv',
    FuelConsumption = 'fuel_consumption',
    CapacityUtilizationFactor = 'capacity_utilization_factor',
    DeemedGeneration = 'deemed_generation',
    SetPoint = 'setpoint',
    StringCurrent = 'string_current',
    StringCurrentHeatmap = 'string_current - heatmap',
    StringCurrentAverage = 'string_current - average',
    ActivePower = 'active_power',
    PerformanceRatio = 'performance_ratio',
    ExpectedDeviation = 'expected_deviation',
    RevenueGeneration = 'revenue_generation',
    ExportTotalEnergy = 'export_total_power',
    DailyGenerationTEB = 'daily_generation_teb',
}


export const metrics = [
    { label: 'Daily Generation', value: MetricType.DailyGeneration },
    { label: 'Specific Yield', value: MetricType.SpecificYield },
    { label: 'Specific Yield - Heatmap', value: MetricType.SpecificYieldHeatmap },
    { label: 'Specific Yield vs Irradiation', value: MetricType.SpecificYieldVsIrradiation },
    { label: 'Energy Performance', value: MetricType.EnergyPerformance },
    { label: 'Actual vs Expected', value: MetricType.ActualVsExpected },
    { label: 'CO2 Avoidance', value: MetricType.CO2Avoidance },
    { label: 'DG PV Grid Management', value: MetricType.DGPVGridManagement },
    { label: 'Fuel Consumption', value: MetricType.FuelConsumption },
    { label: 'Capacity Utilization Factor', value: MetricType.CapacityUtilizationFactor },
    { label: 'Deemed Generation', value: MetricType.DeemedGeneration },
    { label: 'Set Point', value: MetricType.SetPoint },
    { label: 'String Current', value: MetricType.StringCurrent },
    { label: 'String Current - Heatmap', value: MetricType.StringCurrentHeatmap },
    { label: 'String Current - Average', value: MetricType.StringCurrentAverage },
    { label: 'Active Power', value: MetricType.ActivePower },
    { label: 'Performance Ratio', value: MetricType.PerformanceRatio },
    { label: 'Expected Deviation', value: MetricType.ExpectedDeviation },
    { label: 'Revenue Generation', value: MetricType.RevenueGeneration },
    { label: 'Export Total Energy', value: MetricType.ExportTotalEnergy },
    { label: 'Daily Generation TEB', value: MetricType.DailyGenerationTEB },
];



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
    const [chartType, setChartType] = useState<"bar" | "line">("line");
    const [rangeType, setRangeType] = useState<RangeType>("daily");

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
            value: ChartType.Line,
            icon: <LineChart className="h-5 w-5" />,
            tooltip: "Line Chart view",
        },
        {
            value: ChartType.Bar,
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
        }
        ,
        mutationKey: [ANALYTICS_QUERY.GET_CUMMULATIVE_GENERATION],
        onError: (error: any) => {
            console.error(error);
        },
    })



    // analytics api mapper
    function getAnalyticsApi(chosenMetrics: string, type: ChartType, timeperiod: string) {
        switch (chosenMetrics) {
            case MetricType.DailyGeneration:
                return type === ChartType.Bar || timeperiod !== "daily" ? cummulativeGenerationMutation.mutateAsync : totalActivePowerMutation.mutateAsync;
        }
    }

    const createPayloadFromState = (): AnalyticsPayload | null => {
        try {
            const rangeMap: Record<RangeType, string> = {
                daily: "daily",
                weekly: "custom",
                monthly: "yearly",
                yearly: "yearlyCum",
                custom: "custom",
            };

            const selectedSiteData = sites.find(site => site.siteId === Number(selectedSite));
            if (!selectedSiteData) {
                console.warn("No site data found for selected site:", selectedSite);
                return null;
            }

            let selectedEquipmentsIds = equipmentList
                .filter((equipment: Equipment) => selectedEquipments.includes(equipment.displayName))
                .map((equipment: Equipment) => equipment.equipmentId);

            if (!dateRange.from || !dateRange.to) {
                console.warn("Invalid date range:", dateRange);
                return null;
            }

            if (selectedMetric === MetricType.DailyGeneration) {
                selectedEquipmentsIds = equipmentList
                    .filter((equipment: Equipment) => [
                        "Weather Station",
                        "Energy Meter",
                        "String Inverter",
                        "Central Inverter",
                    ].includes(equipment.equipmentCategory)).map((equipment: Equipment) => equipment.equipmentId);
            }


            const payload: AnalyticsPayload = {
                fromDate: format(dateRange.from, "yyyy-MM-dd"),
                toDate: format(dateRange.to, "yyyy-MM-dd"),
                siteId: selectedSiteData.siteId,
                domain: selectedSiteData.domain,
                capacity: selectedSiteData.installationCapacity,
                energyGenBasedOn: selectedSiteData.energyGenBasedOn,
                equipmentIds: selectedEquipmentsIds,
                parameters: selectedMetric === "active_power" ? ["ActivePower"] : [selectedMetric],
                range: rangeMap[rangeType] as 'daily' | 'custom' | 'yearly' | 'yearlyCum',
                timeperiod: rangeType,
                energyFlag: selectedSiteData.energyFlag || 0,
                intervalMins: selectedSiteData.siteFrequency || 5,
                GraphType: selectedMetric as string,
            };

            return payload;
        } catch (error) {
            console.error("Error creating analytics payload:", error);
            return null;
        }
    };

    const handleApplyChange = async (type?: ChartType) => {
        const chartTypeView = type ? type : chartType;
        try {
            const payload = createPayloadFromState();

            if (!payload) return;

            const analyticsApi = getAnalyticsApi(selectedMetric as string, chartTypeView as ChartType, payload.timeperiod);

            if (payload.siteId !== Number(selectedSite) || !analyticsApi) return;

            if (
                chartTypeView === ChartType.Bar || payload.timeperiod !== "daily"
            ) {
                payload.range = "custom"
            } else {
                payload.range = "daily"
            }


            setIsApplying(true);
            const data = await analyticsApi(payload);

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

    function handleChatTypeChange(type: ChartType) {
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
                                onChange={(val) => handleChatTypeChange(val as ChartType)}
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
                            <ChartWrapper chartName='Daily Generation' data={chartData} chartType={chartType} rangeType={rangeType} />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

// components/analytics/Analytics.tsx
import React from 'react';
import { MetricsTabs } from './MetricsTabs';
import { Card, CardContent } from '@/components/ui/card';

/**
 * Analytics component displays a left panel with a metrics selector and a right panel with a chart placeholder.
 * The metrics selector is implemented using the MetricsTabs component.
 * The chart placeholder is implemented using a gray background with a centered text.
 * The size of the left panel is 25% of the screen width and the right panel takes the remaining space.
 */
export const Analytics = () => {
    const [selectedSite, setSelectedSite] = React.useState<string | null>(null);
    const [selectedMetric, setSelectedMetric] = React.useState<string | null>(null);

    const [selectedEquipments, setSelectedEquipments] = React.useState<Array<string>>([]);

    const equipmentList = [
        'Inverter 1',
        'Inverter 2',
        'String Combiner 1',
        'String Combiner 2',
        'Battery 1',
        'DG Set',
        'Transformer',
        'Meter 1',
        'Meter 2',
        'Weather Station',
        'Cooling System',
        'Heating System',
    ];

    const sites = [
        { id: 'site1', name: 'Site 1' },
        { id: 'site2', name: 'Site 2' },
        { id: 'site3', name: 'Site 3' },
    ];

    const metrics = [
        { label: 'Daily Generation', value: 'daily_generation' },
        { label: 'Specific Yield', value: 'specific_yield' },
        { label: 'Specific Yield - Heatmap', value: 'specific_yield_heatmap' },
        { label: 'Specific Yield vs Irradiation', value: 'specific_yield_vs_irradiation' },
        { label: 'Energy Performance', value: 'energy_performance' },
        { label: 'Actual vs Expected', value: 'ActualVsExcepted' },
        { label: 'CO2 Avoidance', value: 'co2_avoidance' },
        { label: 'DG PV Grid Management', value: 'dgpv' },
        { label: 'Fuel Consumption', value: 'fuel_consumption' },
        { label: 'Capacity Utilization Factor', value: 'capacity_utilization_factor' },
        { label: 'Deemed Generation', value: 'deemed_generation' },
        { label: 'Set Point', value: 'setpoint' },
        { label: 'String Current', value: 'string_current' },
        { label: 'String Current - Heatmap', value: 'string_current - heatmap' },
        { label: 'String Current - Average', value: 'string_current - average' },
        { label: 'Active Power', value: 'active_power' },
        { label: 'Performance Ratio', value: 'performance_ratio' },
        { label: 'Expected Deviation', value: 'expected_deviation' },
        { label: 'Revenue Generation', value: 'revenue_generation' },
        { label: 'Export Total Energy', value: 'export_total_power' },
        { label: 'Daily Generation TEB', value: 'daily_generation_teb' },
    ];

    return (
        <div className="pt-4 flex flex-col md:flex-row gap-2 h-full">
            {/* Left Panel */}
            <Card className="flex-[25%] h-full flex shadow-md border border-muted-foreground/10">
                <CardContent className="flex-1 flex flex-col p-2">
                    <div className="flex-1 border rounded-lg p-2 flex flex-col bg-muted/10">
                        <MetricsTabs
                            sites={sites}
                            metrics={metrics}
                            equipmentList={equipmentList}
                            selectedEquipments={selectedEquipments}
                            setSelectedEquipments={setSelectedEquipments}
                            onSiteChange={setSelectedSite}
                            onMetricChange={setSelectedMetric}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Right Panel */}
            <Card className="flex-[80%] h-full flex shadow-md border border-muted-foreground/10">
                <CardContent className="flex-1 flex flex-col p-2">
                    <div className="flex-1 border rounded-lg p-2 flex flex-col bg-muted/10">
                        <div className="text-gray-500">Toolbar</div>
                        <div className="text-gray-500">Chart Placeholder</div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

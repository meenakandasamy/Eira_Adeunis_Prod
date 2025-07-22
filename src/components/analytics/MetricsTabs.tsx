import React, { useMemo } from 'react';
import { ITabs } from '../common/ITabs';
import { ISelect } from '../common/ISelect';
import { EquipmentSelectList } from './EquipmentList';
import { METRIC_TYPE } from './AnalyticsConstants';
import { GroupedEquipmentAccordion } from './GroupedEquipmentAccordian';
import type { Equipment, EquipmentMaps, GroupedCategoryMap, Metric, Site } from './AnalyticsConstants';
import type { EquipmentItem } from './EquipmentList';

interface MetricsTabsProps {
    sites: Array<Site>;
    selectedSite: number;
    metrics: Array<Metric>;
    selectedMetric: string;
    equipmentList: Array<Equipment>;
    selectedEquipments: Array<string>;
    equipMaps: EquipmentMaps
    setSelectedEquipments: (equipments: Array<string>) => void;
    onSiteChange: (siteId: string) => void;
    onMetricChange: (metric: string) => void;
}

/**
 * MetricsTabs component provides a user interface for selecting a site and a metric.
 * 
 * It consists of two main tabs: "Key Metrics" and "Analysis".
 * 
 * - The "Key Metrics" tab allows users to choose a site from a dropdown list and select a metric to view relevant data.
 *   It displays three sections:
 *   1. Site selection with a dropdown of available sites.
 *   2. Metric Points selection with a dropdown of available metrics.
 *   3. Equipment selection with a list of checkboxes to select multiple equipment items.
 * 
 * - The "Analysis" tab displays a placeholder message indicating that detailed analysis is coming soon.
 * 
 * Props:
 * - sites: An array of site objects, each containing an id and name.
 * - selectedSite: The currently selected site's id.
 * - metrics: An array of metric objects, each with a label and value.
 * - selectedMetric: The currently selected metric's value.
 * - equipmentList: An array of strings representing available equipment.
 * - selectedEquipments: An array of strings representing currently selected equipment.
 * - setSelectedEquipments: Function to update the selected equipment.
 * - onSiteChange: Callback function triggered when a site is selected.
 * - onMetricChange: Callback function triggered when a metric is selected.
 */

export const MetricsTabs: React.FC<MetricsTabsProps> = ({
    sites = [],
    selectedSite,
    metrics = [],
    selectedMetric,
    equipmentList = [],
    selectedEquipments = [],
    equipMaps,
    setSelectedEquipments,
    onSiteChange,
    onMetricChange,
}) => {

    const EqupmentListToOption = useMemo(() => {
        return equipmentList
            .filter((e) => ['String Inverter', 'Central Inverter'].includes(e.equipmentCategory))
            .map((e) => ({ name: e.displayName, disabled: false } as EquipmentItem));
    }, [equipmentList]);


    const allowedMetrics = [
        METRIC_TYPE.INVERTER_PERFORMANCE,
        METRIC_TYPE.ACTIVE_POWER,
    ];

    const grouped = useMemo(() => groupCategories(equipMaps.catgoryAndEquipmap), [equipMaps]);

    const handleEquipmentToggle = (equipmentName: string) => {
        setSelectedEquipments((prevSelected: Array<string>) =>
            prevSelected.includes(equipmentName)
                ? prevSelected.filter((name) => name !== equipmentName)
                : [...prevSelected, equipmentName]
        );
    };

    const tabs = [
        {
            label: 'Key Metrics',
            value: 'metrics',
            content: (
                <>
                    <div className="rounded-md border p-3 bg-background shadow-sm space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Site</label>
                        <ISelect
                            options={sites.map((s) => ({ label: s.siteName, value: s.siteId }))}
                            placeholder="Select a site"
                            onChange={onSiteChange}
                            value={selectedSite as unknown as string}
                        />
                    </div>

                    <div className="rounded-md border p-3 bg-background shadow-sm">
                        <label className="text-sm font-medium text-muted-foreground">Metric Points</label>
                        <ISelect
                            options={metrics}
                            placeholder="Select a metric"
                            onChange={onMetricChange}
                            value={selectedMetric}
                        />
                    </div>

                    <EquipmentSelectList
                        equipmentList={EqupmentListToOption}
                        selected={selectedEquipments}
                        onChange={setSelectedEquipments}
                        disabled={!allowedMetrics.includes(selectedMetric as METRIC_TYPE)}
                    />

                </>
            ),
        },
        {
            label: 'Analysis',
            value: 'analysis',
            content: (
                <div className='flex-1'>
                    <GroupedEquipmentAccordion groupedMap={grouped} selectedEquipments={selectedEquipments} onToggle={setSelectedEquipments} />
                </div>
            ),
        },
    ];

    return <ITabs defaultValue="metrics" tabs={tabs} />;
};

function groupCategories(catgoryAndEquipmap: Record<string, Array<string>>): GroupedCategoryMap {
    const grouped: GroupedCategoryMap = {};

    for (const [originalCategory, displayNames] of Object.entries(catgoryAndEquipmap)) {
        const lower = originalCategory.toLowerCase();

        let group = originalCategory; // default group

        if (lower.includes('meter')) {
            group = 'Meters';
        } else if (lower.includes('inverter')) {
            group = 'Inverters';
        }

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (!grouped[group]) {
            grouped[group] = [];
        }

        grouped[group].push(...displayNames);
    }

    return grouped;
}

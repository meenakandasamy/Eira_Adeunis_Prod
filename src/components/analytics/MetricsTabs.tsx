import React from 'react';
import { ITabs } from '../common/ITabs';
import { ISelect } from '../common/ISelect';
import { EquipmentSelectList } from './EquipmentList';

interface Site {
    id: string;
    name: string;
}

interface Metric {
    label: string;
    value: string;
}

interface MetricsTabsProps {
    sites: Array<Site>;
    metrics: Array<Metric>;
    equipmentList: Array<string>;
    selectedEquipments: Array<string>;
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
 * - metrics: An array of metric objects, each with a label and value.
 * - equipmentList: An array of strings representing available equipment.
 * - selectedEquipments: An array of strings representing currently selected equipment.
 * - setSelectedEquipments: Function to update the selected equipment.
 * - onSiteChange: Callback function triggered when a site is selected.
 * - onMetricChange: Callback function triggered when a metric is selected.
 */

export const MetricsTabs: React.FC<MetricsTabsProps> = ({
    sites = [],
    metrics = [],
    equipmentList = [],
    selectedEquipments = [],
    setSelectedEquipments,
    onSiteChange,
    onMetricChange,
}) => {
    const tabs = [
        {
            label: 'Key Metrics',
            value: 'metrics',
            content: (
                <>
                    <div className="rounded-md border p-3 bg-background shadow-sm space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Site</label>
                        <ISelect
                            options={sites.map((s) => ({ label: s.name, value: s.id }))}
                            placeholder="Select a site"
                            onChange={onSiteChange}
                        />
                    </div>

                    <div className="rounded-md border p-3 bg-background shadow-sm">
                        <label className="text-sm font-medium text-muted-foreground">Metric Points</label>
                        <ISelect
                            options={metrics}
                            placeholder="Select a metric"
                            onChange={onMetricChange}
                            maxHeight="200px"
                        />
                    </div>

                    <EquipmentSelectList
                        equipmentList={equipmentList}
                        selected={selectedEquipments}
                        onChange={setSelectedEquipments}
                    />

                </>
            ),
        },
        {
            label: 'Analysis',
            value: 'analysis',
            content: (
                <div className="p-3 border rounded-md bg-background shadow-sm">
                    <p className="text-sm font-medium">Analysis Coming Soon</p>
                    <p className="text-muted-foreground text-xs">
                        This section will include detailed analysis.
                    </p>
                </div>
            ),
        },
    ];

    return <ITabs defaultValue="metrics" tabs={tabs} />;
};

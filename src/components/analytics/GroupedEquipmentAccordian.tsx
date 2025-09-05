import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FolderClosed, FolderOpen, Loader, SendHorizonal, TriangleAlert } from 'lucide-react';
import { RightDrawer } from './RightDrawer';
import type { GroupedCategoryMap } from './AnalyticsConstants';
import {
    Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface Props {
    groupedMap: GroupedCategoryMap;
    paramsMap: Record<string, Array<string>>;
    selectedEquipments: Array<string>;
    selectedParams: Array<string>;
    onToggleEquipment: (equipment: string) => void;
    onToggleParam: (equipment: string, param: string) => void;
    onToggleAllParams: (equipment: string) => void;
    isApplying: boolean
    handleApplyChange: () => void
}

export const GroupedEquipmentAccordion: React.FC<Props> = ({
    groupedMap,
    paramsMap,
    selectedEquipments,
    selectedParams,
    onToggleEquipment,
    onToggleParam,
    onToggleAllParams,
    isApplying,
    handleApplyChange
}) => {
    const [openItems, setOpenItems] = useState<Array<string>>([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const orderedGroupKeys = useMemo(() => {
        const keys = Object.keys(groupedMap);
        const priority = ['Inverters', 'Meters'];
        const prioritized = priority.filter(k => keys.includes(k));
        const rest = keys.filter(k => !priority.includes(k)).sort();
        return [...prioritized, ...rest];
    }, [groupedMap]);

    useEffect(() => {
        if (openItems.length > 0 && !drawerOpen) setDrawerOpen(true);
    }, [openItems]);

    const toggleAccordion = (id: string) => {
        setOpenItems(prev =>
            prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
        );
    };

    const triggerApply = () => {
        calculateTotalSelected() === 0 ? undefined : setDrawerOpen(false);
        handleApplyChange();
    }

    const orderedParamKeys = useMemo(() => {
        const keys = Object.keys(paramsMap);
        const priority = ['Inverters', 'Meters'];
        const prioritized = priority.filter(k => keys.includes(k));
        const rest = keys.filter(k => !priority.includes(k)).sort();
        return [...prioritized, ...rest];
    }, [paramsMap]);

    const calculateTotalSelected = () => {
        let total = 0;

        for (const category of Object.keys(groupedMap)) {
            const selectedEquipInCategory = groupedMap[category].filter(eq =>
                selectedEquipments.includes(eq)
            ).length;

            const selectedParamsInCategory = selectedParams.filter(param =>
                param.startsWith(`${category}|`)
            ).length;

            total += selectedEquipInCategory * selectedParamsInCategory;
        }

        return total;
    };


    return (
        <>
            <div className="flex flex-1">
                <Card
                    ref={containerRef}
                    className="w-full p-4 max-h-full overflow-y-auto relative rounded-r-none bg-white dark:bg-gray-900 text-black dark:text-white"
                >
                    <Accordion
                        type="multiple"
                        value={openItems}
                        onValueChange={setOpenItems}
                    >
                        {orderedGroupKeys.map((group, idx) => {
                            const id = `group-${idx}`;
                            const items = groupedMap[group];
                            const selectedCount = items.filter(eq => selectedEquipments.includes(eq)).length;
                            const isOpen = openItems.includes(id);

                            return (
                                <AccordionItem
                                    key={group}
                                    value={id}
                                    className="border-b border-gray-200 dark:border-gray-700"
                                >
                                    <AccordionTrigger
                                        onClick={() => toggleAccordion(id)}
                                        className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        <div className="flex items-center gap-2">
                                            {isOpen ? <FolderOpen /> : <FolderClosed />}
                                            <span className="text-black dark:text-white">{group}</span>
                                        </div>
                                        {selectedCount > 0 && <Badge variant="secondary">{selectedCount}</Badge>}
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <ul>
                                            {items.map(eq => (
                                                <li key={eq} className='p-1'>
                                                    <label className="flex items-center gap-2">
                                                        <Checkbox
                                                            id={eq.replace(/\s/g, '-')}
                                                            checked={selectedEquipments.includes(eq)}
                                                            onCheckedChange={() => onToggleEquipment(eq)}
                                                        />
                                                        <span className="text-sm text-black dark:text-white">
                                                            {eq}
                                                        </span>
                                                    </label>
                                                </li>
                                            ))}
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                    </Accordion>
                </Card>

                <div className="flex flex-col justify-middle flex-1">
                    <button
                        onClick={() => setDrawerOpen(!drawerOpen)}
                        className="border rounded-l-none hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-300
                         dark:border-gray-600 rounded-r-lg flex-1 bg-white dark:bg-gray-900 text-black dark:text-white"
                        aria-label={drawerOpen ? 'Close Drawer' : 'Open Drawer'}
                    >
                        {drawerOpen ? <ChevronLeft /> : <ChevronRight />}
                    </button>
                </div>
            </div>

            <RightDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} anchorRef={containerRef}>
                <Accordion type="multiple" className="w-full h-[44dvh] overflow-y-auto bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                    {orderedParamKeys.map((category, idx) => {
                        const params = paramsMap[category];
                        const paramKeys = params.map((p) => `${category}|${p}`);
                        const selectedCount = paramKeys.filter((key) => selectedParams.includes(key)).length;
                        const allSelected = selectedCount === paramKeys.length;

                        const hasEquipmentSelected = groupedMap[category].some(eq =>
                            selectedEquipments.includes(eq)
                        );

                        const handleSelectAll = () => {
                            if (hasEquipmentSelected) {
                                onToggleAllParams(category);
                            }
                        };

                        return (
                            <AccordionItem
                                key={category}
                                value={`cat-${idx}`}
                                className={`border-b border-gray-200 dark:border-gray-700 ${!hasEquipmentSelected ? 'opacity-50 pointer-events-none' : ''}`}
                            >
                                <div className="flex items-center justify-between p-2 w-full">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id={`select-all-${category}`}
                                            checked={allSelected}
                                            onCheckedChange={handleSelectAll}
                                            disabled={!hasEquipmentSelected}
                                        />
                                        <label
                                            htmlFor={`select-all-${category}`}
                                            className="font-medium"
                                        >
                                            {category}
                                        </label>
                                    </div>
                                    <AccordionTrigger
                                        id={`cat-${idx}`}
                                        className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        {selectedCount > 0 && (
                                            <Badge variant="secondary" className="ml-auto">
                                                {selectedCount} selected
                                            </Badge>
                                        )}
                                    </AccordionTrigger>
                                </div>

                                <AccordionContent className="pl-6 pt-2 space-y-2">
                                    {[...params].sort().map((param) => {
                                        const paramKey = `${category}|${param}`;
                                        return (
                                            <div key={paramKey} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={paramKey}
                                                    checked={selectedParams.includes(paramKey)}
                                                    onCheckedChange={() => onToggleParam(category, param)}

                                                    disabled={!hasEquipmentSelected}
                                                />
                                                <label htmlFor={paramKey} className="text-sm">
                                                    {param}
                                                </label>
                                            </div>
                                        );
                                    })}
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
                </Accordion>
                <div className="mt-4 border-t pt-4 flex justify-between items-center bg-inherit dark:bg-gray-900">
                    <span className="text-sm text-muted-foreground dark:text-gray-400">
                        Total: {calculateTotalSelected()} / 40
                    </span>
                    <button
                        id='accrodianApplyBtn'
                        className={`
                                transition-all duration-300 ease-in-out
                                ${calculateTotalSelected() > 40
                                ? "bg-red-600 text-white cursor-not-allowed opacity-100 scale-100"
                                : "bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-500 dark:hover:bg-blue-600"}
                                gap-2 px-4 py-2 text-sm font-semibold shadow-sm min-w-[160px] rounded-md
                            `}
                        disabled={isApplying || calculateTotalSelected() > 40}
                        onClick={triggerApply}
                    >
                        <span className="flex items-center gap-2 justify-center">
                            {isApplying ? (
                                <Loader className="h-4 w-4 animate-spin" />
                            ) : calculateTotalSelected() > 40 ? (
                                <TriangleAlert className="h-4 w-4" />
                            ) : (
                                <SendHorizonal className="h-4 w-4" />
                            )}
                            <span className="text-sm text-white">
                                {isApplying
                                    ? "Applying..."
                                    : calculateTotalSelected() > 40
                                        ? "Limit Reached"
                                        : "Apply Changes"}
                            </span>
                        </span>
                    </button>

                </div>

            </RightDrawer>
        </>
    );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FolderClosed, FolderOpen, ListCheck, Loader, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { ICheckbox } from '../common/ICheckBox';
import { RightDrawer } from './RightDrawer';
import type { GroupedCategoryMap } from './AnalyticsConstants';
import {
    Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { calculateTotalSelected } from '@/utils/common/analyticsHelper';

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

    const TOTAL_SELECTED = useMemo(() => calculateTotalSelected({ groupedMap, selectedEquipments, selectedParams }), [selectedEquipments, selectedParams, groupedMap]);

    useEffect(() => {
        if (isApplying) return;

        if (TOTAL_SELECTED === 0) return;

        if (TOTAL_SELECTED > 40) {
            toast.error('You can only select maximum 40 parameters at a time.');
            return;
        };

        handleApplyChange();

    }, [selectedParams])

    const orderedParamKeys = useMemo(() => {
        const keys = Object.keys(paramsMap);
        const priority = ['Inverters', 'Meters'];
        const prioritized = priority.filter(k => keys.includes(k));
        const rest = keys.filter(k => !priority.includes(k)).sort();
        return [...prioritized, ...rest];
    }, [paramsMap]);



    const limitReached = useMemo(() => TOTAL_SELECTED > 40, [selectedEquipments, selectedParams]);
    const count = useMemo(() => TOTAL_SELECTED, [selectedEquipments, selectedParams]);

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
                                                        <ICheckbox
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
                        const params = [...new Set(paramsMap[category])];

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
                                        <ICheckbox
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
                                                <ICheckbox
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
                <div className="mt-4 border-t pt-4 flex justify-center items-center bg-inherit dark:bg-gray-900">
                    {/* <span className="text-sm text-muted-foreground dark:text-gray-400">
                        Total: {TOTAL_SELECTED} / 40
                    </span> */}
                    <button
                        id='accrodianApplyBtn'
                        className={`
                                ${limitReached
                                ? "bg-red-600 text-white cursor-not-allowed opacity-100 scale-100"
                                : "bg-blue-600 text-white dark:bg-blue-500 dark:hover:bg-blue-600 transition-all duration-300 ease-in-out"}
                                gap-2 px-4 py-2 text-sm font-semibold shadow-sm min-w-[160px] rounded-md
                            `}
                        disabled={true}
                    >
                        <span className="flex items-center gap-2 justify-center">
                            {isApplying ? (
                                <Loader className="h-4 w-4 animate-spin" />
                            ) : limitReached ? (
                                <TriangleAlert className="h-4 w-4" />
                            ) : (
                                <ListCheck className="h-4 w-4" />
                            )}
                            <span className="text-sm text-white">
                                {isApplying
                                    ? "Applying..."
                                    : limitReached
                                        ? "Limit Reached"
                                        : ` Total: ${count} / 40`}
                            </span>
                        </span>
                    </button>

                </div>

            </RightDrawer>
        </>
    );
};
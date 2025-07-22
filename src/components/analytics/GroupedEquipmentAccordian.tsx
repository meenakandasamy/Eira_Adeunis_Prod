import { Layers3 } from 'lucide-react';
import React, { useState } from 'react';
import type { GroupedCategoryMap } from './AnalyticsConstants';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

interface Props {
    groupedMap: GroupedCategoryMap;
    selectedEquipments: Array<string>;
    onToggle: (equipment: string) => void;
}

export const GroupedEquipmentAccordion: React.FC<Props> = ({
    groupedMap,
    selectedEquipments,
    onToggle
}) => {
    const [openItems, setOpenItems] = useState<Array<string>>([]);

    const toggleItem = (value: string) => {
        setOpenItems((prev) =>
            prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
        );
    };

    const groupKeys = Object.keys(groupedMap);
    const CommonIcon = Layers3;

    return (
        <Card className="w-full p-4">
            <Accordion type="multiple" value={openItems} onValueChange={setOpenItems} className="w-full">
                {groupKeys.map((group, idx) => {
                    const accordionId = `group-${idx}`;
                    const isOpen = openItems.includes(accordionId);

                    return (
                        <AccordionItem key={group} value={accordionId} className="border-b">
                            <AccordionTrigger
                                onClick={() => toggleItem(accordionId)}
                                className="flex items-center gap-2"
                            >
                                <CommonIcon
                                    className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-90 text-primary' : ''
                                        }`}
                                />
                                <span className="text-base font-medium">{group}</span>
                            </AccordionTrigger>
                            <AccordionContent>
                                <ul className="space-y-2 mt-2 pl-1">
                                    {groupedMap[group].map((equipment) => (
                                        <li key={equipment} className="flex items-center gap-2">
                                            <Checkbox
                                                id={equipment}
                                                checked={selectedEquipments.includes(equipment)}
                                                onCheckedChange={() => onToggle(equipment)}
                                            />
                                            <label htmlFor={equipment} className="text-sm">
                                                {equipment}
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
    );
};

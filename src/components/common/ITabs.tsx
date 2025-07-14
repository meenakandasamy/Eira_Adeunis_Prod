import React from 'react';
import type { ReactNode } from 'react';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';

type Tab = {
    label: string;
    value: string;
    content: ReactNode;
};

interface TabsProps {
    defaultValue: string;
    tabs: Array<Tab>;
}

/**
 * ITabs component renders a tabbed interface using the provided tabs.
 * 
 * @param {string} defaultValue - The default tab value to be selected initially.
 * @param {Array<Tab>} tabs - An array of tab objects, each containing a label, value, and content.
 * 
 * The component uses `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent` from the 
 * UI library to display the tabs and their respective content.
 */
export const ITabs: React.FC<TabsProps> = ({ defaultValue, tabs }) => {
    return (
        <Tabs defaultValue={defaultValue} className="flex-1 flex flex-col">
            <TabsList className="w-full mb-1 justify-center">
                {tabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value}>
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>

            {tabs.map((tab) => (
                <TabsContent key={tab.value} value={tab.value} className="flex-1 flex flex-col gap-4 tabs-content-fade">
                    {tab.content}
                </TabsContent>
            ))}
        </Tabs>
    );
};
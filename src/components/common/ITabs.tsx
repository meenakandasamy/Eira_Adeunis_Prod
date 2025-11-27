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
    value?: string;
    onTabChange?: (val: string) => void;
}

/**
 * ITabs is a custom Tabs component that renders a list of tabs and a content area.
 *
 * The component takes the following props:
 * - `defaultValue`: The default value of the tabs, which should be the value of one of the tabs in the `tabs` array.
 * - `tabs`: An array of objects with `label` and `value` properties, representing the tabs to be rendered.
 * - `value`: Optional. The current value of the tabs, which should be the value of one of the tabs in the `tabs` array.
 * - `onTabChange`: Optional. A callback function triggered with the selected tab's value.
 *
 * The component renders a list of tabs with labels from the `tabs` array and a content area that renders the content of the currently selected tab.
 *
 * @example
 * import { ITabs } from '@components/common/ITabs';
 *
 * const tabs = [
 *     { label: 'Tab 1', value: 'tab1', content: <div>Tab 1 content</div> },
 *     { label: 'Tab 2', value: 'tab2', content: <div>Tab 2 content</div> },
 * ];
 *
 * <ITabs defaultValue="tab1" tabs={tabs} />
 */
export const ITabs: React.FC<TabsProps> = ({ defaultValue, tabs, value, onTabChange }) => {
    return (
        <Tabs
            defaultValue={defaultValue}
            value={value}
            onValueChange={onTabChange}
            className="flex-1 flex flex-col"
        >
            <TabsList
                className="w-full mb-1 justify-center border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
            >
                {tabs.map((tab) => (
                    <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="text-gray-700 dark:text-gray-300 data-[state=active]:text-primary data-[state=active]:dark:text-white"
                    >
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>

            {tabs.map((tab) => (
                <TabsContent
                    key={tab.value}
                    value={tab.value}
                    className="flex-1 flex flex-col gap-4 tabs-content-fade text-gray-800 dark:text-gray-200"
                >
                    {tab.content}
                </TabsContent>
            ))}
        </Tabs>
    );
};
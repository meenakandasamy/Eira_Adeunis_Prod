import React from 'react';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

interface TabItem {
  label: string;
  value: string;
}

interface CustomTabsProps {
  tabItems: TabItem[];
  selectedTab?: string;
  onTabChange?: (value: string | undefined) => void;
}

export const CustomTabs: React.FC<CustomTabsProps> = ({
  tabItems,
  selectedTab,
  onTabChange,
}) => {
  const defaultTab = tabItems?.[0]?.value || 'default';

  return (
    <Tabs
      value={selectedTab}
      onValueChange={onTabChange}
      defaultValue={selectedTab || defaultTab}
      className="w-full "
    >
<TabsList className="flex flex-col gap-2 w-full bg-white dark:bg-gray-500 sm:bg-gray-100 sm:flex-row">
  {tabItems.map((tab) => (
    <TabsTrigger
      key={tab.value}
      value={tab.value}
      className="
        w-full
        text-center
        px-4
        py-2
        text-sm
        sm:text-base
        bg-gray-100
        dark:bg-gray-500
        dark:text-white
        
      "
    >
      {tab.label}
    </TabsTrigger>
  ))}
</TabsList>


    </Tabs>
  );
}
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
      className="w-full"
    >
      <TabsList className="grid grid-cols-2 gap-2 w-full sm:flex sm:flex-row">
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
              whitespace-nowrap
              overflow-hidden
              text-ellipsis
            "
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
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

// ✅ Update the type of onTabChange here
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
    >
      <TabsList className="gap-10">
        {tabItems.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

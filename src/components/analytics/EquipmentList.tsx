import React, { useCallback } from 'react';

export interface EquipmentItem {
    name: string;
    disabled?: boolean;
}

interface EquipmentSelectListProps {
    equipmentList: Array<EquipmentItem>;
    selected: Array<string>;
    onChange: (selected: Array<string>) => void;
    disabled?: boolean;
}

/**
 * EquipmentSelectList is a component that renders a list of equipment items,
 * allowing users to select and deselect them using checkboxes.
 *
 * Props:
 * - `equipmentList`: An array of equipment items where each item has a `name` and an optional `disabled` flag.
 * - `selected`: An array of strings representing the names of the currently selected equipment items.
 * - `onChange`: A callback function that is triggered when the selection changes, receiving the updated selection array.
 * - `disabled`: An optional flag to disable the entire list, preventing any changes to the selection.
 *
 * The component displays each equipment item with a checkbox. If an item or the entire list is disabled,
 * the checkbox is also disabled, and visual styles are applied to indicate this.
 */
export const EquipmentSelectList: React.FC<EquipmentSelectListProps> = React.memo(({
    equipmentList,
    selected,
    onChange,
    disabled = false,
}) => {
    const handleToggle = useCallback((item: string, isItemDisabled?: boolean) => {
        if (disabled || isItemDisabled) return;

        const updated = selected.includes(item)
            ? selected.filter((e) => e !== item)
            : [...selected, item];

        onChange(updated);
    }, [selected, onChange, disabled]);


    return (
        <div
            className={`rounded-md border p-3 shadow-sm space-y-2 h-[30dvh] overflow-auto 
                ${disabled ? 'bg-gray-100 dark:bg-gray-800 pointer-events-none opacity-60' : 'bg-background dark:bg-gray-900'}
                border-gray-200 dark:border-gray-700
            `}
        >
            <label className="text-sm font-medium text-muted-foreground dark:text-gray-300 mb-2">
                Select Equipment
            </label>
            <div className="flex flex-col space-y-1 overflow-auto max-h-[22dvh]">
                {equipmentList.map(({ name, disabled: itemDisabled }) => (
                    <label
                        key={name}
                        className={`flex items-center space-x-2 text-sm ml-4 transition-opacity 
                            ${(disabled || itemDisabled) ? 'opacity-50 cursor-not-allowed' : ''} 
                            text-foreground dark:text-gray-200
                        `}
                    >
                        <input
                            name={name}
                            id={name}
                            type="checkbox"
                            className="accent-primary dark:accent-blue-500"
                            checked={selected.includes(name)}
                            onChange={() => handleToggle(name, itemDisabled)}
                            disabled={disabled || itemDisabled}
                        />
                        <span>{name}</span>
                    </label>
                ))}
            </div>
        </div>
    );
});

import React from 'react';

interface EquipmentSelectListProps {
    equipmentList: Array<string>;
    selected: Array<string>;
    onChange: (selected: Array<string>) => void;
}

/**
 * A multi-select component to select equipment from a list
 * 
 * @param {{ equipmentList: Array<string>, selected: Array<string>, onChange: (selected: Array<string>) => void }} props
 * @returns {JSX.Element} A div containing a label and a list of checkboxes
 */
export const EquipmentSelectList: React.FC<EquipmentSelectListProps> = ({
    equipmentList,
    selected,
    onChange,
}) => {
    const handleToggle = (item: string) => {
        const updated = selected.includes(item)
            ? selected.filter((e) => e !== item)
            : [...selected, item];

        onChange(updated);
    };

    return (
        <div className="rounded-md border p-3 bg-background shadow-sm space-y-2 h-[30dvh] overflow-auto">
            <label className="text-sm font-medium text-muted-foreground mb-2">Select Equipment</label>
            <div className="flex flex-col space-y-1 overflow-auto max-h-[22dvh]">
                {equipmentList.map((item) => (
                    <label key={item} className="flex items-center space-x-2 text-sm ml-4">
                        <input
                            type="checkbox"
                            className="accent-primary"
                            checked={selected.includes(item)}
                            onChange={() => handleToggle(item)}
                        />
                        <span>{item}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};
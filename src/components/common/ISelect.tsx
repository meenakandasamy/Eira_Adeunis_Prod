import React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Option = {
    label: string;
    value: string | number;
};

interface SelectProps {
    ID: string
    options: Array<Option>;
    placeholder: string;
    onChange: (value: string) => void;
    maxHeight?: string;
    value?: string
}

/**
 * ISelect is a custom select component that renders a dropdown menu for selecting options.
 *
 * Props:
 * - `ID`: A unique identifier for the component.
 * - `options`: An array of option objects, each containing a `label` and `value`.
 * - `placeholder`: A string to display when no option is selected.
 * - `onChange`: A callback function triggered with the selected option's value.
 * - `maxHeight`: Optional. A string defining the maximum height of the dropdown content.
 * - `value`: Optional. The currently selected option's value.
 *
 * The component uses `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, and `SelectItem`
 * from a UI library to render the select interface. The dropdown content scrolls
 * if the number of options exceeds the specified `maxHeight`.
 */

export const ISelect: React.FC<SelectProps> = ({
    ID,
    options,
    placeholder,
    onChange,
    maxHeight = '250px',
    value,
}) => {

    return (
        <Select key={ID} value={value ?? ''} onValueChange={onChange}>
            <SelectTrigger
                key={ID + "trigger"}
                aria-label={ID + "trigger"}
                className={`
                    w-full 
                    bg-white dark:bg-gray-900 
                    border border-gray-300 dark:border-gray-700 
                    text-gray-800 dark:text-gray-200 
                    placeholder-gray-500 dark:placeholder-gray-400 
                    hover:border-gray-400 dark:hover:border-gray-500
                `}
            >
                <SelectValue key={ID + "Triggervalue"} placeholder={placeholder} />
            </SelectTrigger>

            <SelectContent
                style={{ maxHeight, overflowY: 'auto' }}
                className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700"
            >
                {options.map((opt) => (
                    <SelectItem
                        id={opt.value as string}
                        key={opt.value}
                        value={opt.value as string}
                        className="hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        {opt.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
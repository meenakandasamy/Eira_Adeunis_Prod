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
    options,
    placeholder,
    onChange,
    maxHeight = '250px',
    value,
}) => {
    return (
        <Select value={value ?? ''} onValueChange={onChange}>
            <SelectTrigger className="w-full">
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent style={{ maxHeight, overflowY: 'auto' }}>
                {options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value as string}>
                        {opt.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
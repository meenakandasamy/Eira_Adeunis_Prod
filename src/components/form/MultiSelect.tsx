import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';

interface MultiSelectProps {
  label: string;
  styles?: any;
  options: Array<string | number>;
  selected: Array<string | number>;
  onChange: (selected: Array<string | number>) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  styles = {},
  options = [],
  selected = [],
  onChange,
  placeholder = 'Select options...',
  disabled,
}) => {
  const [open, setOpen] = useState(false);

  const toggleOption = (value: string | number) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div className={styles?.wrapper}>
      <label
        htmlFor={label}
        className={cn('text-sm font-medium text-gray-700', styles?.label)}
      >
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className={cn(
              'w-full justify-between hover:bg-transparent font-normal cursor-pointer',
              styles?.button,
            )}
          >
            <p className="text-left truncate">
              {selected.length ? selected.join(', ') : placeholder}
            </p>
            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn('w-full min-w-[240px] p-0 z-[9999]', styles?.popover)}
        >
          <Command>
            {options.length > 0 ? (
              <>
                <CommandInput placeholder="Search..." />
                <CommandList>
                  {options.map((option) => (
                    <CommandItem
                      key={option}
                      onSelect={() => toggleOption(option)}
                      className={cn('cursor-pointer', styles?.item)}
                    >
                      <div
                        className={cn(
                          'mr-2 flex h-6 w-4 items-center justify-center rounded-sm border',
                          selected.includes(option)
                            ? 'bg-primary text-primary-foreground'
                            : 'opacity-50',
                          styles?.checkIcon,
                        )}
                      >
                        {selected.includes(option) && (
                          <Check className={cn('h-6 w-4', styles?.check)} />
                        )}
                      </div>
                      {option}
                    </CommandItem>
                  ))}
                </CommandList>
              </>
            ) : (
              <div className="p-4 text-sm text-gray-500 text-center">
                No options available
              </div>
            )}
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useStore } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import { useFieldContext } from '../../hooks/app.form-context';
import { ErrorMessages } from './errorMessage';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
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
  onBlur?: () => void;
  required?:boolean
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  styles = {},
  options = [],
  selected = [],
  onChange,
  required,
  onBlur, // <- here
  placeholder = 'Select options...',
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<any>(null);
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);
  const handleBlur = () => {
    timeoutRef.current = setTimeout(() => {
      if (onBlur) onBlur();
    }, 100);
  };

  const handleFocus = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const toggleOption = (value: string | number) => {
    console.log(selected.includes(value));
    
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      onBlur={handleBlur}
      onFocus={handleFocus}
      className={styles?.wrapper}
    >
      <label
        htmlFor={label}
        className={cn('text-sm font-medium text-gray-700 border-gray-200', styles?.label)}
      >
        {label}
          {required && <span className="text-red-400"> *</span>}
      </label>
      
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className={cn(
              'w-full justify-between hover:bg-transparent font-normal cursor-pointer border-gray-200',
              styles?.button,
            )}
          >
            <p className="text-left truncate">
              {selected.length ? selected.join(', ') : placeholder}
            </p>
            <ChevronDown className="ml-2 h-4 w-4 opacity-50 border-gray-200" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn(' min-w-[17vw] p-0 z-[9999] border-gray-200', styles?.popover)}
        >
          <Command>
            {options.length > 0 ? (
              <>
                <CommandInput placeholder="Search..." />
                <CommandEmpty>
                  <div className="text-sm text-gray-500 opacity-50">
                    No results found.
                  </div>
                </CommandEmpty>
                <CommandList>
                  {options.map((option) => (
                    <CommandItem
                      key={option}
                      onSelect={() => toggleOption(option)}
                      className={cn('cursor-pointer', styles?.item)}
                    >
                      <div
                        className={cn(
                          'mr-2 flex h-6 w-4 items-center justify-center rounded-sm border border-gray-200',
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
              <div className="p-4 text-sm text-gray-500 text-center border-gray-200">
                No options available
              </div>
            )}
          </Command>
        </PopoverContent>
      </Popover>
          {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
};
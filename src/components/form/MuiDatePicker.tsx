import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker as MUIDatePickerComponent } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { type Dayjs } from 'dayjs';
import { useFieldContext } from '../../hooks/app.form-context';
import { ErrorMessages } from './errorMessage';
import { useDarkMode } from '../../hooks/useDarkMode';

export function MuiDatePicker({
  label,
  styles,
  onChange,
  disabled,
}: {
  label: string;
  styles?: any;
  disabled?: boolean;
  onChange?: (name: string, value: any) => void;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);
  const { darkMode } = useDarkMode();
  
  // Convert field value to Dayjs object
  const getPickerValue = (value: string | Date | undefined): Dayjs | null => {
    if (!value) return null;
    if (value instanceof Date) {
      return dayjs(value);
    }
    if (typeof value === 'string') {
      // Try parsing different date formats
      let parsed = dayjs(value);
      if (!parsed.isValid()) {
        // Try parsing as date string (e.g., "Mon Jan 01 2024" or "January 01, 2024")
        const dateObj = new Date(value);
        if (!isNaN(dateObj.getTime())) {
          parsed = dayjs(dateObj);
        }
      }
      return parsed.isValid() ? parsed : null;
    }
    return null;
  };

  const [dateValue, setDateValue] = React.useState<Dayjs | null>(() => {
    return getPickerValue(field.state.value);
  });

  // Update when field value changes externally
  React.useEffect(() => {
    const newValue = getPickerValue(field.state.value);
    setDateValue(newValue);
  }, [field.state.value]);

  const handleChange = (newValue: Dayjs | null) => {
    setDateValue(newValue);
    
    // Convert Dayjs to Date for form
    const dateObj = newValue ? newValue.toDate() : undefined;
    if (dateObj) {
      field.handleChange(dateObj.toDateString() as string);
    } else {
      field.handleChange('');
    }
    
    onChange?.(field.name, dateObj);
    field.handleBlur();
  };

  const datePickerStyles = darkMode ? {
    backgroundColor: 'transparent',
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'transparent',
      color: '#f3f4f6',
      '& fieldset': {
        borderColor: 'rgba(255, 255, 255, 0.23)',
      },
      '&:hover fieldset': {
        borderColor: 'rgba(255, 255, 255, 0.5)',
      },
      '&.Mui-focused fieldset': {
        borderColor: 'rgba(255, 255, 255, 0.7)',
      },
    },
    '& .MuiInputBase-input': {
      color: '#f3f4f6',
    },
    '& .MuiInputBase-input::placeholder': {
      color: 'rgba(255, 255, 255, 0.5)',
    },
  } : {};

  return (
    <div className={styles?.wrapper ?? 'flex flex-col gap-1'}>
      <label
        htmlFor={label}
        className={styles?.label ?? 'text-sm font-medium text-gray-700 dark:text-white'}
      >
        {label}
      </label>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <MUIDatePickerComponent
          value={dateValue}
          onChange={handleChange}
          format="DD-MM-YYYY"
          views={['year', 'month', 'day']}
          disabled={disabled}
          slotProps={{
            textField: {
              size: 'small',
              fullWidth: true,
              className: styles?.input ?? 'w-full h-9',
              sx: datePickerStyles,
            },
            popper: {
              sx: darkMode ? {
                '& .MuiPaper-root': {
                  backgroundColor: '#1f2937',
                  color: '#f3f4f6',
                  '& .MuiPickersDay-root': {
                    color: '#f3f4f6',
                    '&.Mui-selected': {
                      backgroundColor: '#3b82f6',
                      color: '#ffffff',
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    },
                  },
                  '& .MuiPickersCalendarHeader-root': {
                    color: '#f3f4f6',
                  },
                  '& .MuiPickersArrowSwitcher-button': {
                    color: '#f3f4f6',
                  },
                  '& .MuiDayCalendar-weekContainer': {
                    color: '#f3f4f6',
                  },
                  '& .MuiPickersYear-yearButton': {
                    color: '#f3f4f6',
                    '&.Mui-selected': {
                      backgroundColor: '#3b82f6',
                      color: '#ffffff',
                    },
                  },
                  '& .MuiPickersMonth-monthButton': {
                    color: '#f3f4f6',
                    '&.Mui-selected': {
                      backgroundColor: '#3b82f6',
                      color: '#ffffff',
                    },
                  },
                },
              } : {},
            },
          }}
        />
      </LocalizationProvider>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}



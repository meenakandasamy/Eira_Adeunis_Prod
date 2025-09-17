import { useEffect, useMemo, useState } from "react"
import {
    addDays,
    addMonths,
    endOfMonth,
    endOfWeek,
    endOfYear,
    isToday,
    startOfMonth,
    startOfWeek,
    startOfYear,
    subMonths,
} from "date-fns"
import {
    CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Settings,
} from "lucide-react"
import debounce from 'lodash-es/debounce';
import { RANGE_TYPE } from "../analytics/AnalyticsConstants";
import type { DateRange, OnSelectHandler } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { useIsMobile } from "@/hooks/useIsMobile";


const buttonClass =
    "cursor-pointer hover:bg-muted/20 focus-visible:ring-0 focus:outline-none active:bg-muted/30 transition-colors hover:text-muted-foreground px-2 py-1 text-xs md:text-sm"

const Divider = () => (
    <div className="w-px bg-muted-foreground/20 self-stretch mx-1" />
)

interface DateRangeControllerProps {
    value: DateRange
    range: RANGE_TYPE
    onChange: (range: DateRange) => void
    onRangeTypeChange: (type: RANGE_TYPE) => void
    disabled?: boolean
    ItemsDisabled?: {
        disablePrevious: boolean
        disableNext: boolean
        disablePreset: boolean
        disableCustom: boolean
    }
}


/**
 * A component that allows users to select and manage date ranges.
 *
 * This component provides options to select predefined date ranges such as daily, weekly,
 * monthly, yearly, or a custom range. It displays the current date range and allows users
 * to navigate to previous or next ranges. Users can also open a calendar popover to select
 * a custom date range.
 *
 * @param {DateRangeControllerProps} props - The props for the DateRangeController component.
 * @param {DateRange} props.value - The current date range value.
 * @param {RANGE_TYPE} props.range - The initial range type.
 * @param {(range: DateRange) => void} props.onChange - Callback when the date range changes.
 * @param {(type: RANGE_TYPE) => void} props.onRangeTypeChange - Callback when the range type changes.
 * @param {boolean} [props.disabled] - Whether the component is disabled.
 * @param {{ disablePrevious: boolean, disableNext: boolean, disablePreset: boolean, disableCustom: boolean }} [props.ItemsDisabled] - An object containing the disabled state of each item.
 *
 * @returns {JSX.Element} The rendered DateRangeController component.
 */
export function DateRangeController(props: DateRangeControllerProps) {
    const {
        value,
        range,
        onChange,
        onRangeTypeChange,
        disabled,
        ItemsDisabled
    } = props

    const [rangeType, setRangeType] = useState<RANGE_TYPE>(range)

    const [isPopoverOpen, setIsPopoverOpen] = useState(false)
    const [customRange, setCustomRange] = useState<DateRange>(value)

    const [startDate, setStartDate] = useState(customRange.from ?? new Date())
    const [endDate, setEndDate] = useState(customRange.to ?? new Date())

    useEffect(() => {
        if (value.from && value.to) {
            setStartDate(value.from)
            setEndDate(value.to)
            setCustomRange(value)
        }

        if (range !== rangeType) {
            setRangeType(range)
        }
    }, [value.from?.getTime(), value.to?.getTime(), range])


    /**
     * Updates the start and end dates, and notifies the parent component of the new range if the
     * "onChange" prop is given.
     *
     * @param {Date} from - The new start date.
     * @param {Date} to   - The new end date.
     */
    const updateDates = (from: Date, to: Date, rangeVal: RANGE_TYPE) => {
        const today = new Date()
        const clampedTo = to > today ? today : to
        const clampedFrom = from > clampedTo ? clampedTo : from

        setStartDate(clampedFrom)
        setEndDate(clampedTo)
        setCustomRange({ from: clampedFrom, to: clampedTo })
        onChange({ from: clampedFrom, to: clampedTo })
        onRangeTypeChange(rangeVal)
    }



    /**
     * Formats a given Date object to a string in the format "DD-MMM-YYYY".
     *
     * The date is formatted using the "en-GB" locale, with a two-digit day,
     * short month name, and four-digit year. The resulting string is converted
     * to uppercase.
     *
     * @param {Date} date - The date to be formatted.
     * @returns {string} The formatted date string.
     */
    const formatDate = (date: Date) =>
        date
            .toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            })
            .toUpperCase()

    /**
     * Updates the start and end dates based on the given range type and reference date.
     *
     * The reference date is used to determine the start and end dates for the selected range type.
     * The start and end dates are then set to the updated values, and the customRange state is updated accordingly.
     *
     * If the range type is "custom", the start and end dates are set to the values of customRange.from and customRange.to.
     * If these values are undefined, the start and end dates are set to the current date.
     *
     * @param {RANGE_TYPE} type - The range type to update the start and end dates for.
     * @param {Date} [referenceDate] - The reference date to use when determining the start and end dates. Defaults to the current date.
     */
    const updateRange = (type: RANGE_TYPE, referenceDate: Date = new Date()) => {
        const today = new Date()
        let start = referenceDate
        let end = referenceDate

        switch (type) {
            case RANGE_TYPE.DAILY:
                start = end = referenceDate
                break
            case RANGE_TYPE.WEEKLY:
                start = startOfWeek(referenceDate, { weekStartsOn: 1 })
                end = endOfWeek(referenceDate, { weekStartsOn: 1 })
                break
            case RANGE_TYPE.THIS_MONTH:
                start = startOfMonth(referenceDate)
                end = endOfMonth(referenceDate)
                break
            case RANGE_TYPE.MONTHLY:
                start = startOfYear(referenceDate)
                end = endOfYear(referenceDate)
                break
            case RANGE_TYPE.YEARLY:
                start = startOfYear(referenceDate)
                end = endOfYear(referenceDate)
                break
            case RANGE_TYPE.LAST_7_DAYS:
                end = referenceDate
                start = addDays(referenceDate, -6)
                break
            case RANGE_TYPE.LAST_30_DAYS:
                end = referenceDate
                start = addDays(referenceDate, -29)
                break
            case RANGE_TYPE.CUSTOM:
                start = customRange.from || new Date()
                end = customRange.to || new Date()
                break
        }

        if (end > today) end = today
        if (start > end) start = end

        updateDates(start, end, type)
        setRangeType(type)
    }

    /**
     * Shifts the currently selected date range by one unit of time based on the selected range type.
     *
     * If the range type is "custom", the start date is shifted, and the end date is updated accordingly so that the
     * duration of the range remains the same.
     *
     * @param {("prev" | "next")} direction - The direction to shift the range. If "prev", the range is shifted to the
     * previous unit of time. If "next", the range is shifted to the next unit of time.
     */
    const shiftRange = (direction: "prev" | "next") => {
        const factor = direction === "next" ? 1 : -1
        let reference = startDate

        switch (rangeType) {
            case RANGE_TYPE.DAILY:
                reference = addDays(startDate, factor)
                break
            case RANGE_TYPE.WEEKLY:
                reference = addDays(startDate, 7 * factor)
                break
            case RANGE_TYPE.THIS_MONTH:
                reference = addMonths(startOfMonth(startDate), factor)
                break
            case RANGE_TYPE.MONTHLY:
                reference = addDays(startOfYear(startDate), 365 * factor)
                break
            case RANGE_TYPE.YEARLY:
                reference = addDays(startOfYear(startDate), 365 * factor)
                break
            case RANGE_TYPE.LAST_7_DAYS: {
                const newStart = addDays(startDate, 7 * factor)
                const newEnd = addDays(endDate, 7 * factor)

                const today = new Date()
                const clampedEnd = newEnd > today ? today : newEnd
                const clampedStart = newStart > clampedEnd ? clampedEnd : newStart

                setStartDate(clampedStart)
                setEndDate(clampedEnd)
                setCustomRange({ from: clampedStart, to: clampedEnd })
                updateDates(clampedStart, clampedEnd, RANGE_TYPE.LAST_7_DAYS)
                return
            }
            case RANGE_TYPE.LAST_30_DAYS: {
                const newStart = addDays(startDate, 30 * factor)
                const newEnd = addDays(endDate, 30 * factor)

                const today = new Date()
                const clampedEnd = newEnd > today ? today : newEnd
                const clampedStart = newStart > clampedEnd ? clampedEnd : newStart

                setStartDate(clampedStart)
                setEndDate(clampedEnd)
                setCustomRange({ from: clampedStart, to: clampedEnd })
                updateDates(clampedStart, clampedEnd, RANGE_TYPE.LAST_30_DAYS)
                return
            }
            case RANGE_TYPE.CUSTOM: {
                const diff = endDate.getTime() - startDate.getTime()
                const newStart = addDays(startDate, factor)
                const newEnd = new Date(newStart.getTime() + diff)
                setStartDate(newStart)
                setEndDate(newEnd)
                setCustomRange({ from: newStart, to: newEnd })
                updateDates(newStart, newEnd, rangeType)
                return
            }
        }

        updateRange(rangeType, reference)
    }

    /**
     * Handles a change to the selected range type.
     *
     * Sets the selected range type to the given type, updates the start and end dates accordingly, and closes the
     * popover that allows the user to select a range type.
     *
     * @param {RANGE_TYPE} type - The new selected range type.
     */
    const handleRangeTypeChange = (type: RANGE_TYPE) => {
        setRangeType(type)
        updateRange(type)
        setIsPopoverOpen(false)
    }

    return (
        <TooltipProvider>
            <div className={`flex items-center border rounded-md px-1 bg-background dark:bg-gray-900 border-gray-200 dark:border-gray-700 
                shadow-sm w-fit ${disabled && "pointer-events-none opacity-50"}`}>
                <PrevNextButton direction="prev" onClick={() => shiftRange("prev")} disabled={ItemsDisabled?.disablePrevious || disabled} />

                <Divider />

                <span className="text-xs md:text-sm font-medium  w-[160px] md:w-[220px] text-center">
                    {formatDate(startDate)} - {formatDate(endDate)}
                </span>

                <Divider />

                <PrevNextButton direction="next" onClick={() => shiftRange("next")} disabled={isToday(endDate) || ItemsDisabled?.disableNext || disabled} />

                <Divider />

                <SettingsPopover
                    rangeType={rangeType}
                    onRangeTypeChange={handleRangeTypeChange}
                    isOpen={isPopoverOpen}
                    onOpenChange={setIsPopoverOpen}
                    disabled={ItemsDisabled?.disablePreset || disabled}
                />

                <Divider />

                <CalendarPopover
                    customRange={customRange}
                    updateDates={(from, to) => updateDates(from, to, RANGE_TYPE.CUSTOM)}
                    setRangeType={setRangeType}
                    disabled={ItemsDisabled?.disableCustom || disabled}
                />
            </div>
        </TooltipProvider>
    )
}


/**
 * A button to navigate the calendar to the previous or next date range.
 *
 * @param {{ direction: "prev" | "next", onClick: () => void }} props
 * - `direction`: whether the button navigates to the previous or next date
 *   range.
 * - `onClick`: the function to be called when the button is clicked.
 * - `disabled`: whether the button is disabled.
 *
 * @returns a button component with a tooltip that displays "Previous" or
 * "Next" depending on the `direction` prop.
 */
function PrevNextButton({
    direction,
    onClick,
    disabled
}: {
    direction: "prev" | "next"
    onClick: () => void
    disabled?: boolean
}) {

    const Icon = direction === "prev" ? ChevronLeft : ChevronRight
    const tooltipText = direction === "prev" ? "Previous" : "Next"

    const debouncedClick = useMemo(() => debounce(onClick, 300, { leading: true, trailing: false }), [onClick]);

    useEffect(() => {
        return () => {
            debouncedClick.cancel();
        };
    }, [debouncedClick]);

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={debouncedClick}
                    className={buttonClass}
                    aria-label={tooltipText}
                    disabled={disabled}
                >
                    <Icon className="h-4 w-4 md:h-5 md:w-5" />
                </Button>
            </TooltipTrigger>
            <TooltipContent>{tooltipText}</TooltipContent>
        </Tooltip>
    )
}

/**
 * A settings popover that allows users to select the range type for the DateRangerController.
 *
 * @param {{ rangeType: RANGE_TYPE, onRangeTypeChange: (type: RANGE_TYPE) => void, isOpen: boolean, onOpenChange: (open: boolean) => void }} props
 * - `rangeType`: the current range type. One of "daily", "weekly", "monthly", "yearly", or "custom".
 * - `onRangeTypeChange`: a function that will be called when the user selects a new range type.
 * - `isOpen`: whether the popover is currently open.
 * - `onOpenChange`: a function that will be called when the popover's open state changes.
 * - `disabled`: whether the popover is disabled.
 *
 * @returns a Popover component containing a Button with a Settings icon and a Tooltip with
 * the text "Select Range Type". When the Button is clicked, the Popover will appear, displaying
 * a list of all valid range types. Each range type is displayed as a Button. When a range type
 * Button is clicked, the onRangeTypeChange function will be called with the selected range type.
 * The Popover will close when a range type is selected.
 */
function SettingsPopover({
    rangeType,
    onRangeTypeChange,
    isOpen,
    onOpenChange,
    disabled
}: {
    rangeType: RANGE_TYPE
    onRangeTypeChange: (type: RANGE_TYPE) => void
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    disabled?: boolean
}) {
    /**
     * Formats a given range type string by capitalizing the first letter of each word and replacing underscores with spaces.
     *
     * @param {string} type - The range type string to format.
     * @returns {string} The formatted range type string with capitalized words.
     */
    function formatRangeType(type: string) {
        return type
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    const rangeTypes: Array<RANGE_TYPE> = [
        RANGE_TYPE.DAILY,
        RANGE_TYPE.LAST_7_DAYS,
        RANGE_TYPE.WEEKLY,
        RANGE_TYPE.LAST_30_DAYS,
        RANGE_TYPE.THIS_MONTH,
        RANGE_TYPE.MONTHLY,
        RANGE_TYPE.YEARLY
    ]


    return (
        <Popover open={isOpen} onOpenChange={onOpenChange}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div>
                        <PopoverTrigger asChild disabled={disabled}>
                            <Button variant="ghost" size="icon" className={`ml-1 ${buttonClass}`} aria-label="Select Range Type" disabled={disabled}>
                                <Settings className="h-5 w-5" />
                            </Button>
                        </PopoverTrigger>
                    </div>
                </TooltipTrigger>
                <TooltipContent>Select Range Type</TooltipContent>
            </Tooltip>
            <PopoverContent className="w-40 p-2 bg-white dark:bg-gray-900 text-black dark:text-white border border-gray-200 dark:border-gray-700">
                <div className="flex flex-col gap-1">
                    {rangeTypes.map((type) => (
                        <Button
                            key={type}
                            value={type}
                            variant={rangeType === type ? "secondary" : "ghost"}
                            onClick={() => onRangeTypeChange(type)}
                            className="justify-start text-sm"
                        >
                            {formatRangeType(type)}
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    )
}

/**
 * A popover component that allows users to select a custom date range using a calendar.
 *
 * @param {{ customRange: DateRange | undefined, setCustomRange: React.Dispatch<React.SetStateAction<DateRange | undefined>>, setStartDate: React.Dispatch<React.SetStateAction<Date>>, setEndDate: React.Dispatch<React.SetStateAction<Date>>, setRangeType: React.Dispatch<React.SetStateAction<RANGE_TYPE>> }} props
 * - `customRange`: the currently selected date range.
 * - `setCustomRange`: a function to update the selected date range.
 * - `setStartDate`: a function to update the start date of the range.
 * - `setEndDate`: a function to update the end date of the range.
 * - `setRangeType`: a function to set the range type to "custom" when a date range is selected.
 * - `disabled`: whether the popover is disabled.
 *
 * @returns a Popover component that contains a Button with a Calendar icon and a Tooltip with
 * the text "Pick Custom Date". When the Button is clicked, the Popover appears, displaying
 * a Calendar component. The calendar allows the selection of a date range, updating the
 * relevant state accordingly. The popover closes when a date range is selected.
 */
function CalendarPopover({
    customRange,
    updateDates,
    setRangeType,
    disabled
}: {
    customRange: DateRange | undefined
    updateDates: (from: Date, to: Date) => void
    setRangeType: React.Dispatch<React.SetStateAction<RANGE_TYPE>>
    disabled?: boolean
}) {
    const isMobile = useIsMobile()
    return (
        <Popover>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div>
                        <PopoverTrigger asChild disabled={disabled}>
                            <Button variant="ghost" size="icon" className={buttonClass} aria-label="Pick Custom Date" disabled={disabled}>
                                <CalendarIcon className="h-4 w-4 md:h-5 md:w-5" />
                            </Button>
                        </PopoverTrigger>
                    </div>
                </TooltipTrigger>
                <TooltipContent>Pick Custom Date</TooltipContent>
            </Tooltip>

            <PopoverContent className="w-auto p-2 bg-white dark:bg-gray-900 text-black dark:text-white border border-gray-200 dark:border-gray-700">
                <Calendar
                    autoFocus
                    mode="range"
                    defaultMonth={startOfMonth(subMonths(new Date(), isMobile ? 0 : 1))}
                    endMonth={endOfMonth(new Date())}
                    selected={customRange}
                    onSelect={(range, triggerDate) => {
                        if (!range?.from || !range.to) return;

                        const today = new Date();
                        const normalize = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

                        const selected = normalize(triggerDate);
                        const normalizedToday = normalize(today);

                        const prevFrom = normalize(customRange?.from ?? new Date());
                        const prevTo = normalize(customRange?.to ?? new Date());

                        const distFrom = Math.abs(selected.getTime() - prevFrom.getTime());
                        const distTo = Math.abs(selected.getTime() - prevTo.getTime());

                        let newFrom = prevFrom;
                        let newTo = prevTo;

                        // Special case: if selected equals either, update the other
                        if (selected.getTime() === prevFrom.getTime()) {
                            newTo = selected;
                        } else if (selected.getTime() === prevTo.getTime()) {
                            newFrom = selected;
                        } else if (distFrom <= distTo) {
                            newFrom = selected;
                            if (newFrom > newTo) newTo = newFrom;
                        } else {
                            newTo = selected;
                            if (newFrom > newTo) newFrom = newTo;
                        }

                        // Clamp future dates
                        if (newTo > normalizedToday) newTo = normalizedToday;
                        if (newFrom > newTo) newFrom = newTo;

                        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                        if (triggerDate) {
                            updateDates(newFrom, newTo);
                            setRangeType(RANGE_TYPE.CUSTOM);
                        }

                    }}
                    modifiers={{
                        today: new Date(),
                    }}
                    modifiersClassNames={{
                        today: "bg-blue-500 text-white rounded-md"
                    }}
                    numberOfMonths={isMobile ? 1 : 2}
                    hidden={{ after: new Date() }}
                />
            </PopoverContent>
        </Popover>
    )
}
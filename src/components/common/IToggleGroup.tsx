import * as React from "react"
import { ITooltip } from "./IToolTip"
import { cn } from "@/lib/utils"

export type ToggleItem = {
    value: string
    icon?: React.ReactNode
    label?: string
    tooltip?: string | React.ReactNode
    disabled?: boolean
    hidden?: boolean
}

type IToggleGroupProps = {
    items: Array<ToggleItem>
    value: string
    onChange: (value: string) => void
    className?: string
    itemClassName?: string
    disabled?: boolean
}

/**
 * IToggleGroup is a toggle button group that can be used to select from a predefined set of options.
 *
 * The component renders a horizontal list of toggle buttons, where each button is represented by an icon and/or label.
 * A tooltip can also be provided for each button, which will be displayed when the button is hovered or focused.
 *
 * The component accepts an array of `ToggleItem` objects, which must contain a `value` property and can optionally contain
 * an `icon` and/or `label` property. The `icon` property should be a React node, and the `label` property should be a string.
 * The `tooltip` property can be a string or a React node.
 *
 * The component also accepts a `value` property, which is the currently selected value, and an `onChange` function, which
 * is called when the user selects a new value.
 *
 * The component can be disabled by setting the `disabled` property to `true`.
 *
 * The component also accepts an optional `className` property, which is applied to the outermost `div` element.
 *
 * The component renders a horizontal list of toggle buttons, where each button is represented by an icon and/or label.
 * A tooltip can also be provided for each button, which will be displayed when the button is hovered or focused.
 *
 * If the `disabled` property is set to `true`, the component will be rendered with an `opacity-50` class and a `pointer-events-none` class.
 */
export function IToggleGroup({
    items,
    value,
    onChange,
    className,
    itemClassName,
    disabled = false, // default to false
}: IToggleGroupProps) {
    const visibleItems = items.filter(item => !item.hidden)
    return (
        <div
            className={cn(
                "inline-flex overflow-hidden border rounded-md shadow-sm dark:shadow-black/50 bg-background dark:bg-gray-900",
                "border-muted dark:border-muted/40 dark:bg-muted/10",
                disabled && "pointer-events-none opacity-50",
                className
            )}
        >
            {visibleItems.map((item, index) => {
                const isActive = item.value === value
                const isDisabled = disabled || item.disabled

                const isFirst = index === 0
                const isLast = index === visibleItems.length - 1

                const button = (
                    <button
                        type="button"
                        id={(item.tooltip || item.label || item.value) as string}
                        onClick={() => !isDisabled && onChange(item.value)}
                        disabled={isDisabled}
                        className={cn(
                            "dark:bg-gray-900 relative inline-flex items-center gap-1 px-3 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isFirst && "rounded-l-md",
                            isLast && "rounded-r-md",
                            isDisabled
                                ? "opacity-30 pointer-events-none"
                                : isActive
                                    ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300"
                                    : "text-muted-foreground hover:bg-muted/20 dark:white dark:hover:bg-muted/10",
                            itemClassName
                        )}
                    >
                        {item.icon}
                        {item.label && <span>{item.label}</span>}
                    </button>
                )

                const wrappedButton = item.tooltip ? (
                    <ITooltip key={item.value} content={item.tooltip}>
                        {button}
                    </ITooltip>
                ) : (
                    <div key={item.value}>{button}</div>
                )

                return wrappedButton
            })}
        </div>
    )
}

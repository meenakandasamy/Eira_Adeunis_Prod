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
    return (
        <div
            className={cn(
                "flex items-center border rounded-md bg-background shadow-sm w-fit",
                disabled && "pointer-events-none",
                className
            )}
        >
            {items.map((item, index) => {
                const isActive = item.value === value
                const isDisabled = disabled || item.disabled

                const button = (
                    <button
                        type="button"
                        onClick={() => !isDisabled && onChange(item.value)}
                        disabled={isDisabled}
                        className={cn(
                            "flex items-center gap-1 px-3 py-2 text-sm transition-colors",
                            item.hidden && "hidden",
                            isDisabled
                                ? "opacity-30 pointer-events-none"
                                : isActive
                                    ? "bg-blue-100 text-blue-600 font-medium"
                                    : "text-muted-foreground hover:bg-muted/20",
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

                const shouldRenderDivider = index < items.length - 1

                return (
                    <React.Fragment key={item.value}>
                        {wrappedButton}
                        {shouldRenderDivider && (
                            <div className="w-px bg-muted-foreground/20 self-stretch" />
                        )}
                    </React.Fragment>
                )
            })}
        </div>
    )
}

import * as React from "react"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

type TooltipProps = {
    content: string | React.ReactNode
    children: React.ReactNode
}

/**
 * ITooltip is a wrapper component that provides a tooltip functionality.
 *
 * Props:
 * - `content`: The content to be displayed within the tooltip, which can be a string or a React node.
 * - `children`: The element that triggers the tooltip when hovered or focused.
 *
 * This component utilizes a `TooltipProvider` to manage tooltip interactions,
 * and displays the `content` in a `TooltipContent` element when the `children` element
 * is interacted with.
 */
export function ITooltip({ content, children }: TooltipProps) {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>{children}</TooltipTrigger>
                <TooltipContent>{content}</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
import React from "react"
import { useRouterState } from "@tanstack/react-router"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Card, CardContent } from "@/components/ui/card"

/**
 * Formats a given segment string by transforming camelCase or PascalCase 
 * into separate words, replacing hyphens with spaces, and capitalizing 
 * the first letter of each word.
 *
 * @param segment - The string segment to format.
 * @returns The formatted segment with spaces and capitalization.
 */

function formatSegment(segment: string) {
    return segment
        .replace(/([A-Z])/g, " $1")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase())
        .trim()
}

/**
 * A breadcrumbs component that displays the current route as a list of
 * links, with the last segment of the route displayed as a non-link
 * element. In "condensed" mode (i.e. when there are more than two
 * segments in the route), the component will show only the first and
 * last segments of the route, with an ellipsis (...) in between.
 *
 * The component uses the `useRouterState` hook from `@tanstack/react-router`
 * to get the current pathname from the router state.
 *
 * The component will automatically generate the correct links and
 * formatting for the breadcrumbs based on the route segments.
 */
export function HashBreadcrumbs() {
    const pathname = useRouterState().location.pathname
    const parts = pathname.split("/").filter(Boolean)

    const showCondensed = parts.length > 2
    const lastIndex = parts.length - 1
    const lastSegment = parts[lastIndex]

    return (
        <Card className="w-full border-muted bg-background/50">
            <CardContent className="py-4">
                <Breadcrumb>
                    <BreadcrumbList>
                        {/* Home always shown */}
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="#/"
                                className="text-black hover:text-muted-foreground transition-colors"
                            >
                                Home
                            </BreadcrumbLink>
                        </BreadcrumbItem>

                        {/* Condensed mode: Home > ... > Last */}
                        {showCondensed && (
                            <>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <span className="text-black">...</span>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <span className="text-blue-600 font-medium">
                                        {formatSegment(lastSegment)}
                                    </span>
                                </BreadcrumbItem>
                            </>
                        )}

                        {/* Full mode for 2 or fewer segments */}
                        {!showCondensed &&
                            parts.map((segment, index) => {
                                const fullPath = "#/" + parts.slice(0, index + 1).join("/")
                                const isLast = index === lastIndex

                                return (
                                    <React.Fragment key={index}>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {isLast ? (
                                                <span className="text-blue-600 font-medium select-none">
                                                    {" "}{formatSegment(segment)}
                                                </span>
                                            ) : (
                                                <BreadcrumbLink
                                                    href={fullPath}
                                                    className="text-black hover:text-muted-foreground transition-colors"
                                                >
                                                    {" "}{formatSegment(segment)}
                                                </BreadcrumbLink>
                                            )}
                                        </BreadcrumbItem>
                                    </React.Fragment>
                                )
                            })}
                    </BreadcrumbList>
                </Breadcrumb>
            </CardContent>
        </Card>
    )
}

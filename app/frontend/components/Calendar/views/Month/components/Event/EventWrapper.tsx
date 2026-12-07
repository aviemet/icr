import { useAutoAnimate } from "@formkit/auto-animate/react"
import { Box } from "@mantine/core"
import clsx from "clsx"
import { ContextMenuItemOptions, useContextMenu } from "mantine-contextmenu"
import { CSSProperties, PropsWithChildren, useCallback } from "react"

import { EventResources, BaseCalendarEvent } from "@/components/Calendar"
import { GridDisplayProperties } from "@/components/Calendar/lib/displayStrategies"
import { eventBarClasses } from "@/components/Calendar/lib/eventBarClasses"
import { eventBorderVars } from "@/components/Calendar/lib/eventBorderVars"
import { eventDimClasses } from "@/components/Calendar/lib/eventDimClasses"
import { useEventColorVars } from "@/components/Calendar/lib/useEventColorVars"

import * as classes from "./Event.css"

interface EventWrapperProps<P extends GridDisplayProperties = GridDisplayProperties> extends PropsWithChildren {
	style?: CSSProperties
	event: BaseCalendarEvent<EventResources>
	displayProperties: P
	contextMenuOptions?: (event: BaseCalendarEvent<EventResources>) => ContextMenuItemOptions[]
	setHoverId: React.Dispatch<React.SetStateAction<string>>
}

/**
 * EventWrapper
 * Internal only, used solely to position the event on the calendar view.
 * Event component is passed as children, which can be customized.
 */
export function EventWrapper<P extends GridDisplayProperties = GridDisplayProperties>({
	children,
	style,
	event,
	displayProperties,
	contextMenuOptions,
	setHoverId,
}: EventWrapperProps<P>) {
	const [animationParent] = useAutoAnimate()

	const { showContextMenu } = useContextMenu()

	const colorVars = useEventColorVars(event.color, Boolean(displayProperties.className?.toString().includes("filled")))

	const customMenuItemsWithDivider = useCallback(() => {
		if(!contextMenuOptions) return []

		return [
			{ key: "divider" },
			...contextMenuOptions?.(event),
		]
	}, [contextMenuOptions, event])

	return (
		<Box
			ref={ animationParent }
			className={ clsx(classes.monthEventWrapper, displayProperties.className, eventBarClasses(event), eventDimClasses(event)) }
			style={ {
				"--column-start": displayProperties.columnStart,
				"--column-span": displayProperties.columnSpan,
				...colorVars,
				...eventBorderVars(event),
				...style,
			} as React.CSSProperties }
			data-event-id={ event.id }
			onContextMenu={ contextMenuOptions
				? showContextMenu([
					...customMenuItemsWithDivider(),
				])
				: undefined
			}
			data-id={ event.id }
			onMouseOver={ () => setHoverId(String(event.id)) }
			onMouseOut={ () => setHoverId("") }
		>
			{ children }
		</Box>
	)
}

import { Box, Overlay } from "@mantine/core"
import clsx from "clsx"
import { type ReactNode, useMemo, useRef, useState, useCallback } from "react"

import {
	CalendarProvider,
	CalendarContext,
	BaseCalendarEvent,
	Resource,
	CalendarClickTarget,
	CalendarEventTitleCallback,
	DailyTotalGroup,
	EventResources,
} from "@/components/Calendar"
import { Toolbar } from "@/components/Calendar/components/Toolbar"
import { CalendarLocalizer, useDefaultLocalizer } from "@/components/Calendar/lib/localizers"
import { invariant } from "@/lib"
import { hasUniqueValues } from "@/lib/collections"
import { usePageProps } from "@/lib/hooks"

import * as classes from "./Calendar.css"
import { CalendarPopover, PopoverContentMap } from "./components/CalendarPopover"
import { useCalendarFocusEvent } from "./components/CalendarPopover/useCalendarFocusEvent"
import { useCalendarPopover } from "./components/CalendarPopover/useCalendarPopover"
import { ViewStrategyName, BaseDisplayProperties } from "./lib/displayStrategies"
import { useDraftEvents } from "./lib/draftEvents/useDraftEvents"
import { VIEWS, VIEW_NAMES, NAVIGATION_ACTION, DateRange, viewComponents as defaultViewComponents } from "./views"

type DisplayStrategyMap = {
	[K in VIEW_NAMES]: ViewStrategyName<K>
}

export interface CalendarProps {
	defaultDate?: Date
	defaultView?: VIEW_NAMES
	events: BaseCalendarEvent[]
	deriveRangeEvents?: (range: DateRange) => BaseCalendarEvent[]
	localizer?: CalendarLocalizer
	views?: readonly VIEW_NAMES[]
	displayStrategies?: Partial<DisplayStrategyMap>
	onNavigate?: (newDate: Date, action: NAVIGATION_ACTION, view: VIEW_NAMES) => void
	onViewChange?: (view: VIEW_NAMES) => void
	popoverContent?: Partial<PopoverContentMap>
	onClick?: (target: CalendarClickTarget) => boolean | void
	resources?: Resource[]
	groupByResource?: boolean
	maxEvents?: number
	defaultTitleBuilder?: CalendarEventTitleCallback
	showDailyTotals?: boolean
	flagIncompleteDailyTotals?: boolean
	dailyTotalGroups?: DailyTotalGroup[]
	stickyWeekdays?: boolean
	toolbar?: ReactNode | false
	focusEventId?: string
	onFocusEventHandled?: () => void
}

export function Calendar({
	defaultDate,
	defaultView = VIEWS.month,
	events,
	deriveRangeEvents,
	localizer,
	views = [VIEWS.month, VIEWS.week, VIEWS.day, VIEWS.agenda],
	displayStrategies = {},
	onNavigate,
	onViewChange,
	popoverContent,
	onClick,
	resources = [],
	groupByResource = false,
	maxEvents = Infinity,
	defaultTitleBuilder,
	showDailyTotals,
	flagIncompleteDailyTotals,
	dailyTotalGroups,
	stickyWeekdays,
	toolbar,
	focusEventId,
	onFocusEventHandled,
}: CalendarProps) {
	const localLocalizer = useDefaultLocalizer(localizer)

	const [date, setDate] = useState<Date>(defaultDate || new Date())
	const [prevDate, setPrevDate] = useState<Date>(date)
	const [currentView, setCurrentView] = useState<VIEW_NAMES>(defaultView)

	const {
		popoverOpen,
		target,
		popoverPosition,
		popoverRef,
		handleClick: handlePopoverClick,
		handleContentResize: handlePopoverContentResize,
		close: closePopover,
	} = useCalendarPopover()

	const {
		draftEvents,
		upsertDraftEvent,
		patchDraftEvent,
		removeDraftEvent,
	} = useDraftEvents<BaseCalendarEvent>()

	/**
	 * Dynamically load the currently chosen calendar view type
	 */
	const CalendarViewComponent = defaultViewComponents[currentView]

	const rangeEvents = useMemo(() => {
		if(!deriveRangeEvents) return []

		const viewRange = CalendarViewComponent.range(date, {
			date,
			today: new Date(),
			localizer: localLocalizer,
			events,
			resourcesById: new Map(),
		})

		return deriveRangeEvents({
			start: localLocalizer.startOf(viewRange.start, "day"),
			end: localLocalizer.add(localLocalizer.startOf(viewRange.end, "day"), 1, "day"),
		})
	}, [CalendarViewComponent, date, deriveRangeEvents, events, localLocalizer])

	const combinedEvents = useMemo(() => {
		if(draftEvents.length === 0 && rangeEvents.length === 0) return events
		return [...events, ...rangeEvents, ...draftEvents]
	}, [events, rangeEvents, draftEvents])

	/**
	 * Read and build display strategy preferences object from settings
	 */
	const { settings: { calendar_layout_style } } = usePageProps()

	const localDisplayStrategies = useMemo((): DisplayStrategyMap => ({
		month: calendar_layout_style ?? "split",
		week: calendar_layout_style ?? "split",
		weekStrip: calendar_layout_style ?? "split",
		day: calendar_layout_style ?? "split",
		agenda: "overlap",
		...displayStrategies,
	}), [calendar_layout_style, displayStrategies])

	/**
	 * Collect resources for building headings
	 */
	const resourcesById = useMemo(() => {
		const resourcesMap = new Map<string | number, Resource>()

		invariant(hasUniqueValues(resources, "id"), "[CalendarComponent] Duplicate resource IDs found: Ensure IDs are unique.")

		for(const resource of resources) {
			resourcesMap.set(resource.id, resource)
		}

		return resourcesMap
	}, [resources])

	const handleViewChange = useCallback((view: VIEW_NAMES) => {
		setCurrentView(view)
		onViewChange?.(view)
	}, [onViewChange])

	const handleDateChange = useCallback((action: NAVIGATION_ACTION, newDate?: Date) => {
		if(!localLocalizer) return undefined

		const nextDate = CalendarViewComponent.navigate(
			newDate || date,
			action,
			{
				date: date,
				today: new Date(),
				localizer: localLocalizer,
				events: combinedEvents,
				resourcesById: resourcesById,
			}
		)

		setPrevDate(date)
		setDate(nextDate)

		onNavigate?.(nextDate, action, currentView)

		return nextDate
	}, [CalendarViewComponent, date, combinedEvents, localLocalizer, onNavigate, currentView, resourcesById])

	const handleClick = useCallback((clickTarget: CalendarClickTarget) => {
		const wasHandled = onClick?.(clickTarget)
		if(wasHandled) {
			return
		}

		if(clickTarget.type === "background") {
			if(popoverContent?.background) {
				handlePopoverClick(clickTarget)
				return
			}
			return
		}

		if(clickTarget.type === "event") {
			if(popoverContent?.event || !popoverContent) {
				handlePopoverClick(clickTarget)
				return
			}
		}
	}, [onClick, popoverContent, handlePopoverClick])

	const containerRef = useRef<HTMLDivElement>(null)

	useCalendarFocusEvent({
		focusEventId,
		events: combinedEvents,
		containerRef,
		onFocusOpen: handlePopoverClick,
		onFocusEventHandled,
	})

	const getEventTitle = useCallback(<TEventResources extends EventResources>(
		event: BaseCalendarEvent<TEventResources>,
		displayProperties: BaseDisplayProperties
	): string => {
		const titleBuilder = event.titleBuilder || defaultTitleBuilder

		if(titleBuilder) {
			return titleBuilder({
				start: displayProperties.displayStart ?? event.start,
				end: displayProperties.displayEnd ?? event.end,
				allDay: event.allDay,
				title: event.title,
				open: event.open,
				resources: event.resources,
				resourceId: event.resourceId,
			})
		}

		return event.title
	}, [defaultTitleBuilder])

	const calendarProviderState = useMemo<CalendarContext>(() => ({
		date,
		events: combinedEvents,
		draftEvents,
		upsertDraftEvent,
		patchDraftEvent,
		removeDraftEvent,
		closePopover,
		localizer: localLocalizer,
		handleViewChange,
		handleDateChange,
		onClick: handleClick,
		resourcesById,
		groupByResource,
		maxEvents,
		prevDate,
		currentView,
		defaultTitleBuilder,
		getEventTitle,
	}), [
		date,
		combinedEvents,
		draftEvents,
		upsertDraftEvent,
		patchDraftEvent,
		removeDraftEvent,
		closePopover,
		localLocalizer,
		handleViewChange,
		handleDateChange,
		handleClick,
		resourcesById,
		groupByResource,
		maxEvents,
		prevDate,
		currentView,
		defaultTitleBuilder,
		getEventTitle,
	])

	const resolvedToolbar = toolbar === false
		? null
		: (toolbar ?? <Toolbar views={ views } view={ currentView } />)

	return (
		<Box className={ clsx(classes.calendarOuterContainer) }>
			<CalendarProvider value={ calendarProviderState }>
				{ resolvedToolbar }

				<div ref={ containerRef } className={ clsx(classes.calendar) }>
					<div className={ clsx(classes.calendarInnerContainer) }>
						<CalendarViewComponent
							displayStrategy={ localDisplayStrategies[currentView] }
							showDailyTotals={ showDailyTotals }
							flagIncompleteDailyTotals={ flagIncompleteDailyTotals }
							dailyTotalGroups={ dailyTotalGroups }
							stickyWeekdays={ stickyWeekdays }
						/>
					</div>

					{ popoverOpen && <Overlay opacity={ 0.33 } /> }
				</div>

				{ popoverOpen && target && (
					<CalendarPopover
						className={ clsx(classes.eventPopover) }
						target={ target }
						position={ popoverPosition }
						popoverContent={ popoverContent }
						localizer={ localLocalizer }
						popoverRef={ popoverRef }
						onContentResize={ handlePopoverContentResize }
					/>
				) }

			</CalendarProvider>
		</Box>
	)
}

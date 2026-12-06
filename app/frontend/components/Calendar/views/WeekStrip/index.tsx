import clsx from "clsx"
import { type CSSProperties, type ReactElement, useMemo, useState } from "react"

import { useCalendarContext, EventResources } from "@/components/Calendar"
import {
	useDisplayStrategy,
	GridDisplayProperties,
} from "@/components/Calendar/lib/displayStrategies"
import {
	BaseViewProps,
	createViewComponent,
	NAVIGATION,
	VIEWS,
} from "@/components/Calendar/views"
import { DaysHeading } from "@/components/Calendar/views/Month/components/DaysHeading"
import { EventWrapper, MonthEvent } from "@/components/Calendar/views/Month/components/Event"
import { ShowMore } from "@/components/Calendar/views/Month/components/Event/ShowMore"
import * as monthClasses from "@/components/Calendar/views/Month/MonthView.css"
import { useDynamicHoverStyles } from "@/components/Calendar/views/Month/useDynamicHoverStyles"
import { FormattedTitle } from "@/components/FormattedTitle"

interface WeekStripViewProps<TEventResources extends EventResources> extends BaseViewProps<TEventResources, "weekStrip"> {
	stickyWeekdays?: boolean
}

function WeekStripViewComponent<TEventResources extends EventResources>({
	className,
	style,
	displayStrategy,
	stickyWeekdays = true,
}: WeekStripViewProps<TEventResources>) {
	const { date, localizer, maxEvents, onClick, getEventTitle } = useCalendarContext()

	const eventsByDay = useDisplayStrategy<TEventResources, "weekStrip", GridDisplayProperties>(
		VIEWS.weekStrip,
		displayStrategy,
	)

	const [hoverId, setHoverId] = useState<string>("")
	const dynamicHoverStyles = useDynamicHoverStyles(hoverId)

	const weekdays = useMemo(() => localizer.weekdays(), [localizer])
	const week = useMemo(() => localizer.visibleDays(date, VIEWS.weekStrip), [date, localizer])

	const handleClickBackground = (e: React.MouseEvent<HTMLDivElement>) => {
		if(!(e.target instanceof HTMLElement)) return

		const cell = e.target.closest<HTMLDivElement>(`.${monthClasses.dateCellBackground}`)

		if(cell && cell.dataset.date && onClick) {
			const clickedDate = new Date(cell.dataset.date)
			onClick({ type: "background", date: clickedDate, element: cell })
		}
	}

	let numEventsRows = maxEvents === Infinity ? 0 : maxEvents

	const { backgroundCells, contentCells } = week.reduce((acc, day, weekDayIndex) => {
		const dayMapKey = day.toISOString()

		acc.backgroundCells.push(
			<div
				key={ dayMapKey }
				className={ clsx(monthClasses.dateCellBackground) }
				data-date={ dayMapKey }
			/>,
		)

		const dayEvents = eventsByDay?.get(dayMapKey)
		if(dayEvents) {
			const visibleEvents: ReactElement[] = []
			const overflowEvents: ReactElement[] = []

			dayEvents.forEach(({ event, displayProperties }, dayEventsIndex) => {
				if(
					displayProperties.columnStart === undefined || displayProperties.columnSpan === undefined
				) {
					return
				}

				const eventKey = `${event.id}-${displayProperties.displayStart.toISOString()}-${dayEventsIndex}`
				const eventComponent = (
					<EventWrapper
						key={ eventKey }
						displayProperties={ displayProperties }
						event={ event }
						setHoverId={ setHoverId }
					>
						<MonthEvent
							key={ eventKey }
							event={ event }
							displayProperties={ displayProperties }
							localizer={ localizer }
							className={ clsx(displayProperties.className) }
						>
							<FormattedTitle text={ getEventTitle(event, displayProperties) } />
						</MonthEvent>
					</EventWrapper>
				)

				if(dayEventsIndex < maxEvents) {
					visibleEvents.push(eventComponent)
				} else {
					overflowEvents.push(eventComponent)
				}

				if(numEventsRows !== Infinity && numEventsRows < dayEventsIndex) {
					numEventsRows = dayEventsIndex
				}
			})

			if(overflowEvents.length > 0) {
				visibleEvents.push(
					<ShowMore column={ weekDayIndex + 1 }>
						{ overflowEvents }
					</ShowMore>,
				)
			}

			acc.contentCells.push(visibleEvents)
		}

		return acc
	}, {
		backgroundCells: [] as React.ReactNode[],
		contentCells: [] as React.ReactNode[],
	})

	return (
		<div className={ clsx(monthClasses.monthView, className) } style={ style }>
			<style>{ dynamicHoverStyles }</style>

			<DaysHeading weekdays={ weekdays } sticky={ stickyWeekdays } />

			<div className={ clsx(monthClasses.daysContainer) }>
				<div className={ clsx(monthClasses.row) } style={ {
					"--min-rows": numEventsRows,
				} as CSSProperties }>
					<div
						className={ clsx(monthClasses.rowLayerContainer, monthClasses.backgroundLayer) }
						onClick={ handleClickBackground }
					>
						{ backgroundCells }
					</div>
					<div className={ clsx(monthClasses.rowLayerContainer, monthClasses.contentLayer) }>
						{ contentCells }
					</div>
				</div>
			</div>
		</div>
	)
}

export const WeekStripView = createViewComponent<EventResources, "weekStrip">(WeekStripViewComponent, {
	range: (date, { localizer }) => {
		const start = localizer.firstVisibleDay(date, VIEWS.weekStrip)
		const end = localizer.lastVisibleDay(date, VIEWS.weekStrip)
		return { start, end }
	},
	navigate: (date, action, { localizer }) => {
		switch(action) {
			case NAVIGATION.today:
				return new Date()
			case NAVIGATION.previous:
				return localizer.add(date, -1, "week")
			case NAVIGATION.next:
				return localizer.add(date, 1, "week")
			default:
				return date
		}
	},
	title: (date, { localizer }) => localizer.format(date, localizer.messages.formats.weekStripTitle),
})

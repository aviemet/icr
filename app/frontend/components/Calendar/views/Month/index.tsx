import clsx from "clsx"
import { chunk } from "es-toolkit"
import { type CSSProperties, useMemo, useRef, useState } from "react"

import { useCalendarContext, EventResources } from "@/components/Calendar"
import { calculateDailyHours, calculateDailyHoursByGroup } from "@/components/Calendar/lib/calculateDailyHours"
import { calculateOpenDays, calculateOpenDaysByGroup } from "@/components/Calendar/lib/calculateOpenDays"
import {
	BaseViewProps,
	createViewComponent,
	NAVIGATION,
	VIEWS,
} from "@/components/Calendar/views"

import { DailyTotals, type DailyTotalLine } from "./components/DailyTotals"
import { DaysHeading } from "./components/DaysHeading"
import { buildDayEventCells } from "./components/Event"
import * as classes from "./MonthView.css"
import { useDynamicHoverStyles } from "./useDynamicHoverStyles"
import { CalendarTransitionContainer } from "../../lib/CalendarTransitionContainer"
import {
	useDisplayStrategy,
	GridDisplayProperties,
} from "../../lib/displayStrategies"

interface MonthViewProps<TEventResources extends EventResources> extends BaseViewProps<TEventResources, "month"> {
	showDailyTotals?: boolean
}

function MonthViewComponent<TEventResources extends EventResources>({
	className,
	style,
	displayStrategy,
	showDailyTotals = true,
	flagIncompleteDailyTotals = false,
	dailyTotalGroups,
	stickyWeekdays = true,
}: MonthViewProps<TEventResources>) {
	const { date, localizer, events, maxEvents, onClick, getEventTitle } = useCalendarContext()

	const eventsByDay = useDisplayStrategy<TEventResources, "month", GridDisplayProperties>(
		VIEWS.month,
		displayStrategy
	)

	const [hoverId, setHoverId] = useState<string>("")
	const dynamicHoverStyles = useDynamicHoverStyles(hoverId)

	// Calculate daily totals once for all days
	const dailyTotals = useMemo(() => {
		return calculateDailyHours(events, localizer)
	}, [events, localizer])

	const openDays = useMemo(() => {
		return calculateOpenDays(events, localizer)
	}, [events, localizer])

	const dailyTotalsByGroup = useMemo(() => {
		if(!dailyTotalGroups || dailyTotalGroups.length === 0) return undefined
		return calculateDailyHoursByGroup(events, localizer, dailyTotalGroups)
	}, [dailyTotalGroups, events, localizer])

	const openDaysByGroup = useMemo(() => {
		if(!dailyTotalGroups || dailyTotalGroups.length === 0) return undefined
		return calculateOpenDaysByGroup(events, localizer, dailyTotalGroups)
	}, [dailyTotalGroups, events, localizer])

	const footerLines = dailyTotalGroups && dailyTotalGroups.length > 0 ? dailyTotalGroups.length : 1

	// Split the month into weeks for grid layout
	const weekdays = useMemo(() => localizer.weekdays(), [localizer])
	const weeks = useMemo(() => {
		return chunk(localizer.visibleDays(date, VIEWS.month), weekdays.length)
	}, [date, localizer, weekdays.length])

	const handleClickBackground = (e: React.MouseEvent<HTMLDivElement>) => {
		if(!(e.target instanceof HTMLElement)) return

		const cell = e.target.closest<HTMLDivElement>(`.${classes.dateCellBackground}`)

		if(cell && cell.dataset.date && onClick) {
			const clickedDate = new Date(cell.dataset.date)
			onClick({ type: "background", date: clickedDate, element: cell })
		}
	}

	// Find the max rows displayed in a week
	const minRows = { value: maxEvents === Infinity ? 0 : maxEvents }

	const animationContainerRef = useRef<HTMLDivElement>(null)
	const today = new Date()
	const startOfToday = localizer.startOf(today, "day")

	return (
		<div className={ clsx(classes.monthView, className) } style={ style } ref={ animationContainerRef }>
			<style>{ dynamicHoverStyles }</style>

			<CalendarTransitionContainer containerRef={ animationContainerRef }>
				<DaysHeading weekdays={ weekdays } sticky={ stickyWeekdays } />

				<div className={ clsx(classes.daysContainer) }>

					{ /* Iterate over the weeks in the month to create rows */ }
					{ weeks.map((week, index) => {

						// Iterate over the days in the week for displaying events in date cells
						const { backgroundCells, headingCells, contentCells, totalCells } = week.reduce((acc, day, weekDayIndex) => {
							const dayMapKey = day.toISOString()
							const isToday = localizer.isSame(day, today, "day")
							const isPastDay = localizer.isBefore(day, startOfToday)
							const isOutOfRange = !localizer.isSame(day, date, "month")
							/**
							 * BACKGROUND LAYER
							 */
							acc.backgroundCells.push(
								<div
									key={ dayMapKey }
									className={ clsx(classes.dateCellBackground, {
										[classes.dateTodayCell]: isToday,
										[classes.datePast]: isPastDay,
										[classes.outOfRange]: isOutOfRange,
									}) }
									data-date={ dayMapKey }
								/>
							)

							/**
							 * HEADING LAYER
							 */
							acc.headingCells.push(
								<div
									className={ clsx(classes.dateCellHeading, {
										[classes.dateToday]: isToday,
										[classes.outOfRange]: isOutOfRange,
									}) }
									key={ dayMapKey }
								>
									<span>{ day.getDate() }</span>
								</div>
							)

							/**
							 * EVENTS LAYER
							 */
							const dayEvents = eventsByDay?.get(dayMapKey)

							if(dayEvents) {
								const { cells, highestRowIndex } = buildDayEventCells({
									dayEvents,
									weekDayIndex,
									maxEvents,
									localizer,
									setHoverId,
									getEventTitle,
									startOfToday,
								})

								if(minRows.value < highestRowIndex) {
									minRows.value = highestRowIndex
								}

								acc.contentCells.push(cells)
							}

							/**
							 * DAILY TOTALS LAYER
							 */
							if(showDailyTotals) {
								const totalLines: DailyTotalLine[] = dailyTotalGroups && dailyTotalsByGroup && openDaysByGroup
									? dailyTotalGroups.map(group => ({
										id: group.id,
										label: group.label,
										color: group.color,
										minutes: dailyTotalsByGroup.get(group.id)?.get(dayMapKey) ?? 0,
										isIncomplete: group.flagIncomplete === true && openDaysByGroup.get(group.id)?.has(dayMapKey) === true,
									}))
									: [{
										id: "total",
										label: "Total Hours",
										minutes: dailyTotals.get(dayMapKey) || 0,
										isIncomplete: flagIncompleteDailyTotals && openDays.has(dayMapKey),
									}]
								acc.totalCells.push(
									<div key={ `total_${dayMapKey}` } className={ clsx(classes.dateCellFooter) }>
										<DailyTotals lines={ totalLines } />
									</div>
								)
							}

							return acc // reducer iteration return value
						}, {
							backgroundCells: [] as React.ReactNode[],
							headingCells: [] as React.ReactNode[],
							contentCells: [] as React.ReactNode[],
							totalCells: [] as React.ReactNode[],
						}) // Ends reducer

						// week map iteration return value
						// Uses the values built in the reducer to build week rows using 3 (possibly 4) layers
						return (
							<div className={ clsx(classes.row) } key={ `week_${index}` } style={ {
								"--min-rows": minRows.value,
								"--footer-lines": footerLines,
							} as CSSProperties }>
								<div
									className={ clsx(classes.rowLayerContainer, classes.backgroundLayer) }
									onClick={ handleClickBackground }
								>
									{ /* Visual layer providing structure and background color to the weeks */ }
									{ backgroundCells }
								</div>
								<div className={ clsx(classes.rowLayerContainer, classes.headingLayer) }>
									{ /* Taking up one grid row of the calendar week to display the date cell date */ }
									{ headingCells }
								</div>
								<div className={ clsx(classes.rowLayerContainer, classes.contentLayer) }>
									{ /* CSS-grid container for displaying the events for the week */ }
									{ contentCells }
								</div>
								{ showDailyTotals && (
									<div className={ clsx(classes.rowLayerContainer, classes.footerLayer) }>
										{ /* Optional footer to display the total hours of events in the day */ }
										{ totalCells }
									</div>
								) }
							</div>
						)
					}) }
				</div>
			</CalendarTransitionContainer>
		</div>
	)
}

export const MonthView = createViewComponent<EventResources, "month">(MonthViewComponent, {
	range: (date, { localizer }) => {
		let start = localizer.firstVisibleDay(date, VIEWS.month)
		let end = localizer.lastVisibleDay(date, VIEWS.month)
		return { start, end }
	},
	navigate: (date, action, { localizer }) => {
		switch(action) {
			case NAVIGATION.today:
				return new Date()
			case NAVIGATION.previous:
				return localizer.add(date, -1, "month")
			case NAVIGATION.next:
				return localizer.add(date, 1, "month")
			default:
				return date
		}
	},
	title: (date, { localizer }) => localizer.format(date, localizer.messages.formats.monthTitle),
})

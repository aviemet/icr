import { useCallback, useMemo, useState } from "react"

import { type NAVIGATION_ACTION, type VIEW_NAMES } from "@/components/Calendar/views"
import { ensureViewName } from "@/lib"
import { ensureDate } from "@/lib/dates"
import { datetime } from "@/lib/formatters"

import { useLocation } from "./useLocation"

export function useCalendarUrlState() {
	const location = useLocation()
	const userTimezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])

	const [calendarDate, setCalendarDate] = useState<Date>(ensureDate(location.params.get("date")))
	const [calendarView, setCalendarView] = useState<VIEW_NAMES>(ensureViewName(location.params.get("view")))

	const scheduleQueryParams = useMemo(() => ({
		date: datetime.dateUrl(calendarDate),
		view: calendarView,
		timezone: userTimezone,
	}), [calendarDate, calendarView, userTimezone])

	const handleViewChange = useCallback((newView: VIEW_NAMES) => {
		setCalendarView(newView)

		const params = new URLSearchParams(window.location.search)
		params.set("view", newView)
		window.history.replaceState({}, "", `${location.pathname}?${params.toString()}`)
	}, [location.pathname])

	const handleNavigate = useCallback((newDate: Date, _action: NAVIGATION_ACTION, view: VIEW_NAMES) => {
		setCalendarDate(newDate)
		setCalendarView(view)

		const params = new URLSearchParams(window.location.search)
		params.set("date", datetime.dateUrl(newDate))
		params.set("view", view)
		window.history.replaceState({}, "", `${location.pathname}?${params.toString()}`)
	}, [location.pathname])

	return {
		location,
		userTimezone,
		calendarDate,
		calendarView,
		scheduleQueryParams,
		handleNavigate,
		handleViewChange,
	}
}

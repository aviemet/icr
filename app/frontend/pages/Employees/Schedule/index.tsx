import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Calendar,
	Group,
	Page,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, EventResources } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { NAVIGATION_ACTION, VIEW_NAMES } from "@/components/Calendar/views"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { isCoverageEvent, recurrenceResources, SchedulePage, useEventBorderColors } from "@/features/CalendarSchedule"
import { ensureViewName, Routes } from "@/lib"
import { ensureDate } from "@/lib/dates"
import { datetime } from "@/lib/formatters"
import { useCalendarScheduleQueryInitialData, useLocation } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetEmployeeSchedules } from "@/queries/employees"

interface ScheduleProps {
	employee: Schema.EmployeesShow
	schedules: Schema.CalendarEventsEmployee[]
}

const DEFAULT_EVENT_COLOR = "#94a3b8"

type ScheduleResources = Record<string, object> & {
	employee?: Schema.EmployeesPersisted
	client?: Schema.ClientsPersisted
	recurrence: ReturnType<typeof recurrenceResources>
	shift?: { service_type_id: string, mileage?: string | number | null }
	category?: { slug: string }
}

function isScheduleResources(resources: EventResources | undefined): resources is ScheduleResources {
	return resources !== undefined && "client" in resources
}

const Schedule = ({ employee, schedules: initialSchedules }: ScheduleProps) => {
	const { t } = useTranslation()

	const formatEventTitle = useEventTitleFormatter()
	const borderColors = useEventBorderColors()
	const location = useLocation()
	const userTimezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])

	const [calendarDate, setCalendarDate] = useState<Date>(ensureDate(location.params.get("date")))
	const [calendarView, setCalendarView] = useState<VIEW_NAMES>(ensureViewName(location.params.get("view")))

	const scheduleQueryInitialData = useCalendarScheduleQueryInitialData(
		`employees/${employee.slug}/schedule`,
		location.params,
		calendarDate,
		calendarView,
		userTimezone,
		initialSchedules,
	)

	const { data } = useGetEmployeeSchedules({
		slug: employee.slug,
		date: datetime.dateUrl(calendarDate),
		view: calendarView,
		timezone: userTimezone,
	}, {
		initialData: scheduleQueryInitialData,
		refetchOnWindowFocus: false,
	})

	const handleViewChange = useCallback((newView: VIEW_NAMES) => {
		setCalendarView(newView)

		const params = new URLSearchParams(location.params)
		params.set("view", newView)
		window.history.replaceState({}, "", `${location.pathname}?${params.toString()}`)
	}, [location.pathname, location.params])

	const handleNavigate = useCallback((newDate: Date, _action: NAVIGATION_ACTION, view: VIEW_NAMES) => {
		setCalendarDate(newDate)
		setCalendarView(view)

		const params = new URLSearchParams(location.params)
		params.set("date", datetime.dateUrl(newDate))
		params.set("view", view)
		window.history.replaceState({}, "", `${location.pathname}?${params.toString()}`)
	}, [location.pathname, location.params])

	const processedSchedules = useMemo((): BaseCalendarEvent<ScheduleResources>[] => {
		if(!data) return []
		return data.map((event) => {
			const client = event.clients?.[0]
			const resources: ScheduleResources = {
				recurrence: recurrenceResources(event),
				shift: {
					service_type_id: event.shift?.service_type?.slug ?? event.shift?.service_type_id ?? "",
					mileage: event.shift?.mileage ?? null,
				},
				category: { slug: event.category?.slug ?? "" },
			}
			if(client) resources.client = client
			return {
				id: event.id,
				title: client ? (client.full_name || client.name) : (event.name ?? ""),
				start: ensureDate(event.starts_at),
				end: ensureDate(event.ends_at),
				allDay: event.all_day,
				countsTowardDailyTotal: isCoverageEvent(event),
				borderColor: event.shift ? undefined : borderColors.nonShift,
				color: client?.color ?? DEFAULT_EVENT_COLOR,
				resources,
			}
		})
	}, [borderColors.nonShift, data])

	const breadcrumbs: Breadcrumb[] = [
		{ title: "Employees", href: Routes.employees() },
		{ title: employee.full_name, href: Routes.employee(employee.slug) },
		{ title: "Schedule" },
	]

	return (
		<Page width="full" title={ `${employee.full_name} Schedule` } breadcrumbs={ breadcrumbs }>
			<SchedulePage>
				<Group justify="space-between">
					<Title>{ t("views.employees.schedule.title", { name: employee?.name }) }</Title>
				</Group>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ processedSchedules }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					defaultTitleBuilder={ (event) => {
						const client = isScheduleResources(event.resources) ? event.resources.client : undefined
						return formatEventTitle(event, client ?? event.title)
					} }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => <EventPopoverContent event={ event } localizer={ localizer } primaryResource="client" />,
					} satisfies Partial<PopoverContentMap> }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

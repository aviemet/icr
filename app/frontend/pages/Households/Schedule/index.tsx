import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Calendar,
	Page,
	Stack,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, EventResources } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { DateRange, NAVIGATION_ACTION, VIEW_NAMES } from "@/components/Calendar/views"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { MemberScheduleLinks } from "@/domains/Households/schedule/MemberScheduleLinks"
import {
	CATEGORY_EVENT_COLOR,
	deriveCoverageGaps,
	isCoverageEvent,
	openShiftEvents,
	useEventBorderColors,
	recurrenceResources,
	SchedulePage,
} from "@/features/CalendarSchedule"
import { ensureViewName, Routes } from "@/lib"
import { ensureDate } from "@/lib/dates"
import { datetime } from "@/lib/formatters"
import { useCalendarScheduleQueryInitialData, useLocation } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetHouseholdScheduleCoverage, useGetHouseholdSchedules } from "@/queries/households"

interface ScheduleProps {
	household: Schema.HouseholdsShow
	coverage: Schema.ClientsCoverage[]
	schedules: Schema.CalendarEventsHousehold[]
}

type ScheduleResources = Record<string, object> & {
	client?: Schema.ClientsPersisted
	employee?: Schema.EmployeesPersisted
	support_contact?: Schema.ClientSupportContactsPersisted
	recurrence?: ReturnType<typeof recurrenceResources>
	shift?: { service_type_id: string, mileage?: string | number | null }
	category?: { slug: string }
}

function isScheduleResources(resources: EventResources | undefined): resources is ScheduleResources {
	return resources !== undefined && ("client" in resources || "employee" in resources)
}

const Schedule = ({ household, coverage: initialCoverage, schedules: initialSchedules }: ScheduleProps) => {
	const { t } = useTranslation()

	const formatEventTitle = useEventTitleFormatter()
	const borderColors = useEventBorderColors()
	const location = useLocation()
	const userTimezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])

	const [calendarDate, setCalendarDate] = useState<Date>(ensureDate(location.params.get("date")))
	const [calendarView, setCalendarView] = useState<VIEW_NAMES>(ensureViewName(location.params.get("view")))

	const scheduleQueryInitialData = useCalendarScheduleQueryInitialData(
		`households/${household.slug}/schedule`,
		location.params,
		calendarDate,
		calendarView,
		userTimezone,
		initialSchedules,
	)

	const { data } = useGetHouseholdSchedules({
		slug: household.slug,
		date: datetime.dateUrl(calendarDate),
		view: calendarView,
		timezone: userTimezone,
	}, {
		initialData: scheduleQueryInitialData,
		refetchOnWindowFocus: false,
	})

	const { data: coverage } = useGetHouseholdScheduleCoverage({ slug: household.slug }, {
		initialData: initialCoverage,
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
			const hasShift = Boolean(event.shift)
			const employee = event.shift?.employee
			const supportContact = event.shift?.support_contact
			const hasSupportContact = supportContact !== undefined && supportContact !== null
			const totalClients = event.clients?.length ?? 0
			const clientInitial = client?.first_name?.trim()?.[0] || client?.full_name?.trim()?.[0] || client?.name?.trim()?.[0]
			const indicatorLabel = totalClients > 1 ? "+" : (clientInitial ? clientInitial.toUpperCase() : undefined)
			const resources: ScheduleResources = {
				recurrence: recurrenceResources(event),
				shift: {
					service_type_id: event.shift?.service_type?.slug ?? event.shift?.service_type_id ?? "",
					mileage: event.shift?.mileage ?? null,
				},
				category: { slug: event.category?.slug ?? "" },
			}
			if(client) resources.client = client
			if(employee) resources.employee = employee
			if(hasSupportContact) resources.support_contact = supportContact

			return {
				id: event.id,
				title: hasSupportContact
					? (supportContact?.name || event.name || "")
					: hasShift && client
						? (client.full_name || client.name)
						: (event.name ?? ""),
				start: ensureDate(event.starts_at),
				end: ensureDate(event.ends_at),
				allDay: event.all_day,
				countsTowardDailyTotal: isCoverageEvent(event),
				borderColor: hasShift ? undefined : borderColors.nonShift,
				color: employee?.color ?? event.shift?.service_type?.color ?? (event.shift ? undefined : CATEGORY_EVENT_COLOR),
				indicatorColor: client?.color,
				indicatorLabel,
				resources,
			}
		})
	}, [borderColors.nonShift, data])

	const openShiftTitle = t("views.clients.schedule.popover.open_shift")

	const deriveOpenShifts = useCallback((range: DateRange): BaseCalendarEvent<ScheduleResources>[] => {
		if(!data || !coverage) return []

		return coverage.flatMap((clientCoverage) => {
			const client = household.clients.find(member => member.id === clientCoverage.client_id)
			if(!client) return []

			const gaps = deriveCoverageGaps(
				data
					.filter(event => isCoverageEvent(event) && event.clients.some(participant => participant.id === client.id))
					.map(event => ({ start: ensureDate(event.starts_at), end: ensureDate(event.ends_at) })),
				{
					rangeStart: range.start,
					rangeEnd: range.end,
					now: new Date(),
					timezone: userTimezone,
					requires24HourCoverage: clientCoverage.requires_24_hour_coverage,
					scheduledThrough: clientCoverage.coverage_scheduled_through
						? ensureDate(clientCoverage.coverage_scheduled_through)
						: undefined,
				},
			)

			return openShiftEvents(gaps, {
				clientId: client.id,
				title: openShiftTitle,
				borderColor: borderColors.openShift,
				resources: { client },
			}).map(openShift => ({ ...openShift, indicatorColor: client.color, indicatorLabel: client.first_name?.trim()?.[0]?.toUpperCase() }))
		})
	}, [borderColors.openShift, coverage, data, household.clients, openShiftTitle, userTimezone])

	const breadcrumbs: Breadcrumb[] = [
		{ title: "Households", href: Routes.households() },
		{ title: household.name, href: Routes.household(household.slug) },
		{ title: "Schedule" },
	]

	return (
		<Page width="full" title={ `${household.name} Schedule` } breadcrumbs={ breadcrumbs }>
			<SchedulePage>
				<Stack gap="xs">
					<Title>{ t("views.households.schedule.title", { name: household.name }) }</Title>
					<MemberScheduleLinks memberships={ household.current_memberships } />
				</Stack>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ processedSchedules }
					deriveRangeEvents={ deriveOpenShifts }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					defaultTitleBuilder={ (event) => {
						if(event.open === true) {
							return formatEventTitle(event, event.title)
						}
						const resources = isScheduleResources(event.resources) ? event.resources : undefined
						const supportContact = resources?.support_contact
						if(supportContact?.person) {
							return formatEventTitle(event, supportContact.person)
						}
						const employee = resources?.employee
						const client = resources?.client
						return formatEventTitle(event, employee ?? client ?? event.title)
					} }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => (
							<EventPopoverContent event={ event } localizer={ localizer } primaryResource="client" />
						),
					} satisfies Partial<PopoverContentMap> }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

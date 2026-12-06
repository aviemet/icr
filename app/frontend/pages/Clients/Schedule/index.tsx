import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Box,
	Button,
	Calendar,
	Group,
	Page,
	Stack,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, EventResources } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { DateRange, NAVIGATION_ACTION, VIEW_NAMES } from "@/components/Calendar/views"
import { PlusIcon } from "@/components/Icons"
import { Modal } from "@/components/Modal"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { EventForm } from "@/domains/Clients/schedule/EventForm"
import { HouseholdScheduleLink } from "@/domains/Clients/schedule/HouseholdScheduleLink"
import { EventCalendarPopover } from "@/domains/Clients/schedule/NewEventCalendarPopover"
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
import { useCalendarScheduleQueryInitialData, useLocation, usePermissions } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetClientScheduleCoverage, useGetClientSchedules } from "@/queries/clients"

interface ScheduleProps {
	client: Schema.ClientsShow
	coverage: Schema.ClientsCoverage
	directors: Schema.EmployeesPersisted[]
	schedules: Schema.CalendarEventsClient[]
}

type ScheduleResources = Record<string, object> & {
	employee: NonNullable<Schema.ShiftsClient["employee"]> | Record<string, never>
	support_contact?: Schema.ClientSupportContactsPersisted
	client: Schema.ClientsShow
	recurrence?: ReturnType<typeof recurrenceResources>
	shift?: { service_type_id: string, mileage?: string | number | null }
	category?: { slug: string }
}

function isScheduleResources(resources: EventResources | undefined): resources is ScheduleResources {
	return resources !== undefined && "employee" in resources && "client" in resources
}

function hasAssignedEmployee(employee: Schema.ShiftsClient["employee"] | undefined | null): employee is NonNullable<Schema.ShiftsClient["employee"]> {
	return employee !== undefined && employee !== null && typeof employee.id === "string"
}

const Schedule = ({ client, coverage: initialCoverage, directors, schedules: initialSchedules }: ScheduleProps) => {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canCreateShift = can("calendar/events", "create")

	const formatEventTitle = useEventTitleFormatter()
	const borderColors = useEventBorderColors()
	const location = useLocation()
	const userTimezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])

	const [calendarDate, setCalendarDate] = useState<Date>(ensureDate(location.params.get("date")))
	const [calendarView, setCalendarView] = useState<VIEW_NAMES>(ensureViewName(location.params.get("view")))

	const scheduleQueryInitialData = useCalendarScheduleQueryInitialData(
		`clients/${client.slug}/schedule`,
		location.params,
		calendarDate,
		calendarView,
		userTimezone,
		initialSchedules,
	)

	const { data } = useGetClientSchedules({
		slug: client.slug,
		date: datetime.dateUrl(calendarDate),
		view: calendarView,
		timezone: userTimezone,
	}, {
		initialData: scheduleQueryInitialData,
		refetchOnWindowFocus: false,
	})

	const { data: coverage } = useGetClientScheduleCoverage({ slug: client.slug }, {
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
			const employee = event.shift?.employee
			const supportContact = event.shift?.support_contact
			const hasSupportContact = supportContact !== undefined && supportContact !== null
			const serviceType = event.shift?.service_type
			return {
				id: event.id,
				title: event.name ?? "",
				start: ensureDate(event.starts_at),
				end: ensureDate(event.ends_at),
				allDay: event.all_day,
				countsTowardDailyTotal: isCoverageEvent(event),
				borderColor: event.shift ? undefined : borderColors.nonShift,
				color: employee?.color ?? serviceType?.color ?? (event.shift ? undefined : CATEGORY_EVENT_COLOR),
				resources: {
					employee: hasAssignedEmployee(employee) ? employee : {},
					...(hasSupportContact ? { support_contact: supportContact } : {}),
					client,
					recurrence: recurrenceResources(event),
					shift: {
						service_type_id: event.shift?.service_type?.slug ?? event.shift?.service_type_id ?? "",
						mileage: event.shift?.mileage ?? null,
					},
					category: { slug: event.category?.slug ?? "" },
				},
			}
		})
	}, [borderColors.nonShift, client, data])

	const openShiftTitle = t("views.clients.schedule.popover.open_shift")

	const deriveOpenShifts = useCallback((range: DateRange): BaseCalendarEvent<ScheduleResources>[] => {
		if(!data || !coverage) return []

		const gaps = deriveCoverageGaps(
			processedSchedules
				.filter(event => event.countsTowardDailyTotal)
				.map(event => ({ start: event.start, end: event.end })),
			{
				rangeStart: range.start,
				rangeEnd: range.end,
				now: new Date(),
				timezone: userTimezone,
				requires24HourCoverage: coverage.requires_24_hour_coverage,
				scheduledThrough: coverage.coverage_scheduled_through ? ensureDate(coverage.coverage_scheduled_through) : undefined,
			},
		)

		return openShiftEvents(gaps, {
			clientId: client.id,
			title: openShiftTitle,
			borderColor: borderColors.openShift,
			resources: { employee: {}, client },
		})
	}, [borderColors.openShift, client, coverage, data, openShiftTitle, processedSchedules, userTimezone])

	const breadcrumbs: Breadcrumb[] = [
		{ title: "Clients", href: Routes.clients() },
		{ title: client.full_name, href: Routes.client(client.slug) },
		{ title: "Schedule" },
	]

	return (
		<Page width="full" title={ `${client.full_name} Schedule` } breadcrumbs={ breadcrumbs }>
			<SchedulePage>
				<Group justify="space-between" align="flex-start">
					<Stack gap="xs">
						<Title>{ t("views.clients.schedule.title", { name: client?.person?.name }) }</Title>
						{ client.household && (
							<HouseholdScheduleLink household={ client.household } />
						) }
					</Stack>
					<Group gap="sm">
						<Button
							component="a"
							href={ Routes.client(client.slug, { tab: "templates" }) }
							variant="default"
						>
							{ t("views.shift_templates.index.title") }
						</Button>
						{ canCreateShift && (
							<Box>
								<Modal
									trigger={
										<Button leftSection={ <PlusIcon /> }>
											{ t("views.clients.schedule.new_shift") }
										</Button>
									}
									title={ t("views.clients.schedule.new_shift") }
								>
									<EventForm client={ client } directors={ directors } />
								</Modal>
							</Box>
						) }
					</Group>
				</Group>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ processedSchedules }
					deriveRangeEvents={ deriveOpenShifts }
					flagIncompleteDailyTotals={ coverage?.requires_24_hour_coverage === true }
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
						if(employee && "id" in employee && typeof employee.id === "string") {
							return formatEventTitle(event, employee)
						}
						return formatEventTitle(event, event.title)
					} }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => (
							<EventPopoverContent
								event={ event }
								localizer={ localizer }
								directors={ directors }
								canClaimOpenShift={ canCreateShift }
							/>
						),
						...(canCreateShift
							? {
								background: (context: { date: Date, time?: Date }) => (
									<EventCalendarPopover
										client={ client }
										directors={ directors }
										selectedDate={ context.time ?? context.date }
									/>
								),
							}
							: {}),
					} satisfies Partial<PopoverContentMap> }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

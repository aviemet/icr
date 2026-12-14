import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Box,
	Button,
	Calendar,
	Group,
	Link,
	Page,
	Stack,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, EventResources } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { DateRange } from "@/components/Calendar/views"
import { PlusIcon } from "@/components/Icons"
import { Modal } from "@/components/Modal"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { CombineOfferPrompt } from "@/domains/Clients/schedule/CombineOfferPrompt"
import { EventForm } from "@/domains/Clients/schedule/EventForm"
import { EventCalendarPopover } from "@/domains/Clients/schedule/NewEventCalendarPopover"
import { ClientShiftTemplatesButton } from "@/domains/Clients/ShiftTemplates/ClientShiftTemplatesButton"
import {
	coverageWindowFor,
	deriveCoverageGaps,
	openShiftEvents,
	HighlightOpenShiftsSwitch,
	useOpenShiftHighlight,
	useSpecialEventAdornments,
	scheduleEventBase,
	scheduleEventResourceFields,
	scheduleEventTitle,
	type ScheduleEventResourceFields,
	SchedulePage,
	shiftEventColor,
} from "@/features/CalendarSchedule"
import { Routes } from "@/lib"
import { useCalendarScheduleQueryInitialData, useCalendarUrlState, usePageProps, usePermissions } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetClientScheduleCoverage, useGetClientSchedules } from "@/queries/clients"

interface ScheduleProps {
	client: Schema.ClientsShow
	coverage: Schema.ClientsCoverage
	directors: Schema.EmployeesPersisted[]
	schedules: Schema.CalendarEventsClient[]
}

type ScheduleResources = Record<string, object> & Partial<ScheduleEventResourceFields> & {
	employee: NonNullable<Schema.ShiftsClient["employee"]> | Record<string, never>
	support_contact?: Schema.ClientSupportContactsPersisted
	client: Schema.ClientsShow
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
	const { settings } = usePageProps()
	const canCreateShift = can("calendar/events", "create")
	const showOpenShifts = settings.show_open_shifts

	const formatEventTitle = useEventTitleFormatter()
	const specialAdornments = useSpecialEventAdornments()
	const {
		location,
		userTimezone,
		calendarDate,
		calendarView,
		scheduleQueryParams,
		handleNavigate,
		handleViewChange,
	} = useCalendarUrlState()
	const [highlightOpenShifts, setHighlightOpenShifts] = useState(false)
	const [combineShiftId, setCombineShiftId] = useState<string | null>(null)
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
		...scheduleQueryParams,
	}, {
		initialData: scheduleQueryInitialData,
		refetchOnWindowFocus: false,
	})

	const { data: coverage } = useGetClientScheduleCoverage({ slug: client.slug }, {
		initialData: initialCoverage,
		refetchOnWindowFocus: false,
	})

	const processedSchedules = useMemo((): BaseCalendarEvent<ScheduleResources>[] => {
		if(!data) return []
		return data.map((event) => {
			const employee = event.shift?.employee
			const supportContact = event.shift?.support_contact
			const hasSupportContact = supportContact !== undefined && supportContact !== null
			const serviceType = event.shift?.service_type
			return {
				...scheduleEventBase(event, specialAdornments.nonShift),
				title: event.name ?? "",
				color: shiftEventColor({
					client,
					employee,
					serviceTypeColor: serviceType?.color,
					isShift: Boolean(event.shift),
				}),
				resources: {
					employee: hasAssignedEmployee(employee) ? employee : {},
					...(hasSupportContact ? { support_contact: supportContact } : {}),
					client,
					...scheduleEventResourceFields(event),
				},
			}
		})
	}, [specialAdornments.nonShift, client, data])

	const highlightedEvents = useOpenShiftHighlight(
		processedSchedules,
		showOpenShifts && highlightOpenShifts,
	)

	const openShiftTitle = t("views.clients.schedule.popover.open_shift")

	const deriveOpenShifts = useCallback((range: DateRange): BaseCalendarEvent<ScheduleResources>[] => {
		if(!showOpenShifts || !data || !coverage) return []

		const gaps = deriveCoverageGaps(
			processedSchedules
				.filter(event => event.countsTowardDailyTotal)
				.map(event => ({ start: event.start, end: event.end })),
			coverageWindowFor(range, coverage, userTimezone),
		)

		return openShiftEvents(gaps, {
			clientId: client.id,
			title: openShiftTitle,
			adornments: specialAdornments.openShift,
			resources: { employee: {}, client },
		})
	}, [specialAdornments.openShift, client, coverage, data, openShiftTitle, processedSchedules, showOpenShifts, userTimezone])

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
						<Title>
							<Link href={ Routes.client(client.slug) } inherit>
								{ t("views.clients.schedule.title", { name: client?.person?.name }) }
							</Link>
						</Title>
					</Stack>
					<Group gap="sm">
						<HighlightOpenShiftsSwitch
							showOpenShifts={ showOpenShifts }
							checked={ highlightOpenShifts }
							onChange={ setHighlightOpenShifts }
						/>
						<ClientShiftTemplatesButton
							clients={ [{
								slug: client.slug,
								name: client.full_name,
								templates: client.shift_templates ?? [],
								householdSlug: client.household?.slug,
							}] }
							manageLinks={ [{
								href: client.household?.slug
									? Routes.household(client.household.slug, { tab: "templates" })
									: Routes.client(client.slug, { tab: "templates" }),
								label: t("views.shift_templates.apply.manage"),
							}] }
							canApply={ canCreateShift }
						/>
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
									<EventForm
										client={ client }
										directors={ directors }
										onShiftSaved={ setCombineShiftId }
									/>
								</Modal>
							</Box>
						) }
					</Group>
				</Group>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ highlightedEvents }
					deriveRangeEvents={ deriveOpenShifts }
					flagIncompleteDailyTotals={ coverage?.requires_24_hour_coverage === true }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					defaultTitleBuilder={ event => scheduleEventTitle(
						formatEventTitle,
						event,
						isScheduleResources(event.resources) ? event.resources : undefined,
					) }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => (
							<EventPopoverContent
								event={ event }
								localizer={ localizer }
								directors={ directors }
								canClaimOpenShift={ canCreateShift }
								onShiftSaved={ setCombineShiftId }
							/>
						),
						...(canCreateShift
							? {
								background: (context: { date: Date, time?: Date }) => (
									<EventCalendarPopover
										client={ client }
										directors={ directors }
										selectedDate={ context.time ?? context.date }
										onShiftSaved={ setCombineShiftId }
									/>
								),
							}
							: {}),
					} satisfies Partial<PopoverContentMap> }
				/>
				<CombineOfferPrompt
					clientSlug={ client.slug }
					householdSlug={ client.household?.slug }
					shiftId={ combineShiftId }
					onShiftOfferConsumed={ () => setCombineShiftId(null) }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

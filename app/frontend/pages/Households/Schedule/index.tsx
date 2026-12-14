import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Calendar,
	Group,
	Page,
	Stack,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, DailyTotalGroup, EventResources } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { DateRange } from "@/components/Calendar/views"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { CombineOfferPrompt } from "@/domains/Clients/schedule/CombineOfferPrompt"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { EventCalendarPopover } from "@/domains/Clients/schedule/NewEventCalendarPopover"
import { HouseholdScheduleActions } from "@/domains/Households/schedule/HouseholdScheduleActions"
import { HouseholdScheduleScopeControl } from "@/domains/Households/schedule/HouseholdScheduleScopeControl"
import { isEventInScope } from "@/domains/Households/schedule/resolveScheduleScope"
import { useHouseholdScheduleScope } from "@/domains/Households/schedule/useHouseholdScheduleScope"
import {
	coverageWindowFor,
	deriveCoverageGaps,
	isCoverageEvent,
	openShiftEvents,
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
import { ensureDate } from "@/lib/dates"
import { useCalendarScheduleQueryInitialData, useCalendarUrlState, usePageProps, usePermissions } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetHouseholdScheduleCoverage, useGetHouseholdSchedules } from "@/queries/households"

interface ScheduleProps {
	household: Schema.HouseholdsShow
	directors: Schema.EmployeesPersisted[]
	schedule_clients: EventFormClient[]
	coverage: Schema.ClientsCoverage[]
	schedules: Schema.CalendarEventsHousehold[]
}

type ScheduleResources = Record<string, object> & Partial<ScheduleEventResourceFields> & {
	client?: EventFormClient
	clients?: EventFormClient[]
	employee?: Schema.EmployeesPersisted
	support_contact?: Schema.ClientSupportContactsPersisted
}

function isScheduleResources(resources: EventResources | undefined): resources is ScheduleResources {
	return resources !== undefined && ("client" in resources || "employee" in resources)
}

const Schedule = ({
	household,
	directors,
	schedule_clients: scheduleClients,
	coverage: initialCoverage,
	schedules: initialSchedules,
}: ScheduleProps) => {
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

	const { scope, selectScope } = useHouseholdScheduleScope(household.current_memberships)

	const scheduleClientsById = useMemo(
		() => new Map(scheduleClients.map(scheduleClient => [scheduleClient.id, scheduleClient])),
		[scheduleClients],
	)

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
		...scheduleQueryParams,
	}, {
		initialData: scheduleQueryInitialData,
		refetchOnWindowFocus: false,
	})

	const { data: coverage } = useGetHouseholdScheduleCoverage({ slug: household.slug }, {
		initialData: initialCoverage,
		refetchOnWindowFocus: false,
	})

	const scopedClient = scope.kind === "client" ? scheduleClientsById.get(scope.clientId) : undefined

	const scopedData = useMemo(
		() => data?.filter(event => isEventInScope(scope, event.clients ?? [])),
		[data, scope],
	)

	const processedSchedules = useMemo((): BaseCalendarEvent<ScheduleResources>[] => {
		if(!scopedData) return []
		return scopedData.map((event) => {
			const eventClients: EventFormClient[] = (event.clients ?? []).map(
				eventClient => scheduleClientsById.get(eventClient.id) ?? eventClient,
			)
			const client = scopedClient ?? eventClients[0]
			const hasShift = Boolean(event.shift)
			const employee = event.shift?.employee
			const supportContact = event.shift?.support_contact
			const hasSupportContact = supportContact !== undefined && supportContact !== null
			const totalClients = eventClients.length
			const clientInitial = client?.first_name?.trim()?.[0] || client?.full_name?.trim()?.[0] || client?.name?.trim()?.[0]
			const indicatorLabel = totalClients > 1 ? "+" : (clientInitial ? clientInitial.toUpperCase() : undefined)
			const resources: ScheduleResources = scheduleEventResourceFields(event)
			if(client) resources.client = client
			if(eventClients.length > 0) resources.clients = eventClients
			if(employee) resources.employee = employee
			if(hasSupportContact) resources.support_contact = supportContact

			return {
				...scheduleEventBase(event, specialAdornments.nonShift),
				title: hasSupportContact
					? (supportContact?.name || event.name || "")
					: hasShift && client
						? (client.full_name || client.name)
						: (event.name ?? ""),
				dailyTotalGroupIds: eventClients.map(eventClient => eventClient.id),
				color: shiftEventColor({
					client,
					employee,
					serviceTypeColor: event.shift?.service_type?.color,
					isShift: hasShift,
				}),
				...(scopedClient ? {} : { indicatorColor: client?.color, indicatorLabel }),
				resources,
			}
		})
	}, [specialAdornments.nonShift, scopedData, scopedClient, scheduleClientsById])

	const highlightedEvents = useOpenShiftHighlight(
		processedSchedules,
		showOpenShifts && highlightOpenShifts,
	)

	const openShiftTitle = t("views.clients.schedule.popover.open_shift")

	const deriveOpenShifts = useCallback((range: DateRange): BaseCalendarEvent<ScheduleResources>[] => {
		if(!showOpenShifts || !data || !coverage) return []

		return coverage.flatMap((clientCoverage) => {
			if(scope.kind === "client" && clientCoverage.client_id !== scope.clientId) return []
			const client = household.clients.find(member => member.id === clientCoverage.client_id)
			if(!client) return []

			const gaps = deriveCoverageGaps(
				data
					.filter(event => isCoverageEvent(event) && event.clients.some(participant => participant.id === client.id))
					.map(event => ({ start: ensureDate(event.starts_at), end: ensureDate(event.ends_at) })),
				coverageWindowFor(range, clientCoverage, userTimezone),
			)

			return openShiftEvents(gaps, {
				clientId: client.id,
				title: openShiftTitle,
				adornments: specialAdornments.openShift,
				resources: { client: scheduleClientsById.get(client.id) ?? client },
			}).map(openShift => scope.kind === "client"
				? openShift
				: { ...openShift, indicatorColor: client.color, indicatorLabel: client.first_name?.trim()?.[0]?.toUpperCase() })
		})
	}, [specialAdornments.openShift, coverage, data, household.clients, openShiftTitle, scheduleClientsById, scope, showOpenShifts, userTimezone])

	const dailyTotalGroups = useMemo((): DailyTotalGroup[] => {
		return household.current_memberships.map(membership => ({
			id: membership.client.id,
			label: membership.client.first_name || membership.client.full_name,
			color: membership.client.color,
			flagIncomplete: coverage?.find(clientCoverage => clientCoverage.client_id === membership.client.id)
				?.requires_24_hour_coverage === true,
		}))
	}, [coverage, household.current_memberships])

	const scopedCoverage = scope.kind === "client"
		? coverage?.find(clientCoverage => clientCoverage.client_id === scope.clientId)
		: undefined

	const breadcrumbs: Breadcrumb[] = [
		{ title: "Households", href: Routes.households() },
		{ title: household.name, href: Routes.household(household.slug) },
		{ title: "Schedule" },
	]

	return (
		<Page width="full" title={ `${household.name} Schedule` } breadcrumbs={ breadcrumbs }>
			<SchedulePage>
				<Group justify="space-between" align="flex-start">
					<Stack gap="xs">
						<Title>{ t("views.households.schedule.title", { name: household.name }) }</Title>
						<HouseholdScheduleScopeControl
							memberships={ household.current_memberships }
							scope={ scope }
							onChange={ selectScope }
						/>
					</Stack>
					<HouseholdScheduleActions
						householdSlug={ household.slug }
						memberships={ household.current_memberships }
						scheduleClients={ scheduleClients }
						defaultClientIds={ scopedClient ? [scopedClient.id] : undefined }
						directors={ directors }
						showOpenShifts={ showOpenShifts }
						highlightOpenShifts={ highlightOpenShifts }
						onHighlightOpenShiftsChange={ setHighlightOpenShifts }
						canCreateShift={ canCreateShift }
						onShiftSaved={ setCombineShiftId }
					/>
				</Group>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ highlightedEvents }
					deriveRangeEvents={ deriveOpenShifts }
					{ ...(scope.kind === "all"
						? { dailyTotalGroups }
						: { flagIncompleteDailyTotals: scopedCoverage?.requires_24_hour_coverage === true }) }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					defaultTitleBuilder={ (event) => {
						const resources = isScheduleResources(event.resources) ? event.resources : undefined
						return scheduleEventTitle(formatEventTitle, event, resources, resources?.client)
					} }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => (
							<EventPopoverContent
								event={ event }
								localizer={ localizer }
								primaryResource="client"
								directors={ directors }
								canClaimOpenShift={ canCreateShift }
								onShiftSaved={ setCombineShiftId }
							/>
						),
						...(canCreateShift && scheduleClients.length > 0
							? {
								background: (context: { date: Date, time?: Date }) => (
									<EventCalendarPopover
										client={ scopedClient ?? scheduleClients[0] }
										memberClients={ scheduleClients }
										initialClientIds={ scopedClient ? [scopedClient.id] : undefined }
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
					householdSlug={ household.slug }
					shiftId={ combineShiftId }
					onShiftOfferConsumed={ () => setCombineShiftId(null) }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

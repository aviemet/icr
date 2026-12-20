import { useCallback, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Calendar,
	Group,
	Page,
	Stack,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, type CalendarClickTarget, DailyTotalGroup } from "@/components/Calendar"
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
	findEventIdForShift,
	householdCoverageGapEvents,
	isScheduleResources,
	PasteShiftBanner,
	processedHouseholdScheduleEvents,
	type HouseholdScheduleResources,
	useOpenShiftHighlight,
	usePasteShift,
	useSpecialEventAdornments,
	scheduleEventTitle,
	SchedulePage,
} from "@/features/CalendarSchedule"
import { ExplanationModal } from "@/features/ScheduleAlerts"
import { Routes } from "@/lib"
import { useCalendarScheduleQueryInitialData, useCalendarUrlState, usePageProps, usePermissions } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetHouseholdScheduleCoverage, useGetHouseholdSchedules } from "@/queries/households"

interface ScheduleProps {
	household: Schema.HouseholdsSchedule
	directors: Schema.EmployeesPersisted[]
	schedule_clients: EventFormClient[]
	coverage: Schema.ClientsCoverage[]
	schedules: Schema.CalendarEventsHousehold[]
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
	const [pasteFocusShiftId, setPasteFocusShiftId] = useState<string | undefined>(undefined)
	const pendingPasteFocusShiftIdRef = useRef<string | null>(null)

	const handleShiftPasted = useCallback((shiftId: string) => {
		pendingPasteFocusShiftIdRef.current = shiftId
		setCombineShiftId(shiftId)
	}, [])

	const handleCombineOfferConsumed = useCallback(() => {
		setCombineShiftId(null)
		const pendingShiftId = pendingPasteFocusShiftIdRef.current
		pendingPasteFocusShiftIdRef.current = null
		if(pendingShiftId) setPasteFocusShiftId(pendingShiftId)
	}, [])

	const pasteShift = usePasteShift({
		slug: scheduleClients[0]?.slug ?? "",
		householdSlug: household.slug,
		onShiftPasted: handleShiftPasted,
	})

	const handleCalendarClick = useCallback((target: CalendarClickTarget) => {
		if(pasteShift.copiedShift && target.type === "background") {
			void pasteShift.pasteAt({ date: target.date, time: target.time })
			return true
		}
		return undefined
	}, [pasteShift])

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

	const processedSchedules = useMemo((): BaseCalendarEvent<HouseholdScheduleResources>[] => {
		if(!scopedData) return []
		return processedHouseholdScheduleEvents(
			scopedData,
			scheduleClientsById,
			scopedClient,
			specialAdornments.nonShift,
		)
	}, [specialAdornments.nonShift, scopedData, scopedClient, scheduleClientsById])

	const highlightedEvents = useOpenShiftHighlight(
		processedSchedules,
		showOpenShifts && highlightOpenShifts,
	)

	const pasteFocusEventId = findEventIdForShift(highlightedEvents, pasteFocusShiftId)

	const openShiftTitle = t("views.clients.schedule.popover.open_shift")

	const deriveOpenShifts = useCallback((range: DateRange): BaseCalendarEvent<HouseholdScheduleResources>[] => {
		if(!showOpenShifts || !data || !coverage) return []

		return householdCoverageGapEvents(
			data,
			coverage,
			range,
			household.clients,
			scheduleClientsById,
			scope,
			userTimezone,
			openShiftTitle,
			specialAdornments.openShift,
		)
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

				<PasteShiftBanner
					copiedShift={ pasteShift.copiedShift }
					pasting={ pasteShift.pasting }
					onCancel={ pasteShift.cancelPaste }
				/>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ highlightedEvents }
					focusEventId={ pasteFocusEventId }
					onFocusEventHandled={ () => setPasteFocusShiftId(undefined) }
					deriveRangeEvents={ deriveOpenShifts }
					{ ...(scope.kind === "all"
						? { dailyTotalGroups }
						: { flagIncompleteDailyTotals: scopedCoverage?.requires_24_hour_coverage === true }) }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					onClick={ handleCalendarClick }
					defaultTitleBuilder={ (event) => {
						const resources = isScheduleResources<HouseholdScheduleResources>(event.resources) ? event.resources : undefined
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
								canCopyShift={ canCreateShift }
								onCopyShift={ pasteShift.startPaste }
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
					onShiftOfferConsumed={ handleCombineOfferConsumed }
				/>
				<ExplanationModal
					opened={ pasteShift.explanationOpened }
					alerts={ pasteShift.explanationAlerts }
					onConfirm={ pasteShift.confirmExplanation }
					onCancel={ pasteShift.cancelExplanation }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

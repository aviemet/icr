import { useCallback, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Calendar,
	Group,
	Link,
	Page,
	Stack,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, type CalendarClickTarget } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { DateRange } from "@/components/Calendar/views"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { ClientScheduleActions } from "@/domains/Clients/schedule/ClientScheduleActions"
import { CombineOfferPrompt } from "@/domains/Clients/schedule/CombineOfferPrompt"
import { EventCalendarPopover } from "@/domains/Clients/schedule/NewEventCalendarPopover"
import {
	clientCoverageGapEvents,
	findEventIdForShift,
	isScheduleResources,
	PasteShiftBanner,
	processedClientScheduleEvents,
	type ClientScheduleResources,
	stripShiftIdParam,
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
import { useGetClientScheduleCoverage, useGetClientSchedules } from "@/queries/clients"

interface ScheduleProps {
	client: Schema.ClientsSchedule
	coverage: Schema.ClientsCoverage
	directors: Schema.EmployeesPersisted[]
	schedules: Schema.CalendarEventsClient[]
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
		slug: client.slug,
		householdSlug: client.household?.slug,
		onShiftPasted: handleShiftPasted,
	})

	const handleCalendarClick = useCallback((target: CalendarClickTarget) => {
		if(pasteShift.copiedShift && target.type === "background") {
			void pasteShift.pasteAt({ date: target.date, time: target.time })
			return true
		}
		return undefined
	}, [pasteShift])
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

	const processedSchedules = useMemo((): BaseCalendarEvent<ClientScheduleResources>[] => {
		if(!data) return []
		return processedClientScheduleEvents(data, client, specialAdornments.nonShift)
	}, [specialAdornments.nonShift, client, data])

	const highlightedEvents = useOpenShiftHighlight(
		processedSchedules,
		showOpenShifts && highlightOpenShifts,
	)

	const urlFocusEventId = findEventIdForShift(highlightedEvents, location.params.get("shift_id") ?? undefined)
	const pasteFocusEventId = findEventIdForShift(highlightedEvents, pasteFocusShiftId)

	const openShiftTitle = t("views.clients.schedule.popover.open_shift")

	const deriveOpenShifts = useCallback((range: DateRange): BaseCalendarEvent<ClientScheduleResources>[] => {
		if(!showOpenShifts || !data || !coverage) return []

		return clientCoverageGapEvents(
			processedSchedules,
			range,
			coverage,
			userTimezone,
			client,
			openShiftTitle,
			specialAdornments.openShift,
		)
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
					<ClientScheduleActions
						client={ client }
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
					focusEventId={ pasteFocusEventId ?? urlFocusEventId }
					onFocusEventHandled={ () => {
						setPasteFocusShiftId(undefined)
						stripShiftIdParam()
					} }
					onClick={ handleCalendarClick }
					deriveRangeEvents={ deriveOpenShifts }
					flagIncompleteDailyTotals={ coverage?.requires_24_hour_coverage === true }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					defaultTitleBuilder={ event => scheduleEventTitle(
						formatEventTitle,
						event,
						isScheduleResources<ClientScheduleResources>(event.resources) ? event.resources : undefined,
					) }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => (
							<EventPopoverContent
								event={ event }
								localizer={ localizer }
								directors={ directors }
								canClaimOpenShift={ canCreateShift }
								canCopyShift={ canCreateShift }
								onCopyShift={ pasteShift.startPaste }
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

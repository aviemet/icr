import { useMemo, useState } from "react"

import { Box } from "@/components"
import { Calendar, type CalendarClickTarget, type DailyTotalGroup } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { VIEWS, type VIEW_NAMES } from "@/components/Calendar/views"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { scheduleEventTitle } from "@/features/CalendarSchedule"
import { resolveFirstDayOfWeek } from "@/lib/firstDayOfWeek"
import { usePageProps } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetServiceTypes } from "@/queries"

import {
	entriesToEvents,
	isPatternEventResources,
	patternPresentationEmployees,
	type PatternEntryDraft,
	type PatternMemberClient,
} from "./entryEventMapping"
import { PATTERN_ANCHOR_MONDAY } from "./patternAnchor"
import { PatternBackgroundPopover } from "./PatternBackgroundPopover"
import { PatternEventPopover } from "./PatternEventPopover"
import { createPatternLocalizer } from "./patternLocalizer"
import { PatternToolbar } from "./PatternToolbar"

const PATTERN_VIEWS = [VIEWS.week, VIEWS.weekStrip] as const

type TemplatePatternCalendarProps = {
	client: PatternMemberClient
	memberClients?: EventFormClient[]
	directors?: Schema.EmployeesPersisted[]
	entries: PatternEntryDraft[]
	onChange: (entries: PatternEntryDraft[]) => void
}

export function TemplatePatternCalendar({
	client,
	memberClients,
	directors = [],
	entries,
	onChange,
}: TemplatePatternCalendarProps) {
	const [view, setView] = useState<VIEW_NAMES>(VIEWS.weekStrip)
	const { settings } = usePageProps()
	const firstDayOfWeek = resolveFirstDayOfWeek(settings?.first_day_of_week)
	const localizer = useMemo(() => createPatternLocalizer(firstDayOfWeek), [firstDayOfWeek])
	const formatEventTitle = useEventTitleFormatter()
	const { data: serviceTypes = [] } = useGetServiceTypes()
	const presentationClients = useMemo(
		() => (memberClients && memberClients.length > 0 ? memberClients : [client]),
		[client, memberClients],
	)
	const catalog = useMemo(() => ({
		client,
		memberClients: memberClients && memberClients.length > 0 ? memberClients : undefined,
		employees: patternPresentationEmployees(presentationClients, directors, entries),
		serviceTypes,
		firstDayOfWeek,
	}), [client, directors, entries, firstDayOfWeek, memberClients, presentationClients, serviceTypes])
	const events = useMemo(() => entriesToEvents(entries, catalog), [catalog, entries])
	const dailyTotalGroups = useMemo((): DailyTotalGroup[] | undefined => {
		if(!memberClients || memberClients.length === 0) return undefined
		return memberClients.map(member => ({
			id: member.id,
			label: member.first_name || member.full_name,
			color: member.color,
		}))
	}, [memberClients])

	const upsertEntry = (draft: PatternEntryDraft, replaceId?: string | number) => {
		const next = [...entries]
		const matchIndex = next.findIndex(entry => {
			if(draft.id && entry.id) return entry.id === draft.id
			if(replaceId === undefined) return false
			const eventId = entry.id ?? `draft-${entry.day_of_week}-${entry.starts_at}`
			return String(eventId) === String(replaceId).replace(/-wrap$/, "")
		})

		if(matchIndex >= 0) {
			next[matchIndex] = { ...next[matchIndex], ...draft, _destroy: undefined }
		} else {
			next.push(draft)
		}
		onChange(next)
	}

	const removeEntry = (target: PatternEntryDraft, eventId: string | number) => {
		onChange(entries.flatMap(entry => {
			const currentId = entry.id ?? `draft-${entry.day_of_week}-${entry.starts_at}`
			const paintedId = String(eventId).replace(/-wrap$/, "")
			const matches = (target.id && entry.id)
				? entry.id === target.id
				: String(currentId) === paintedId
			if(!matches) return [entry]
			if(entry.id) return [{ ...entry, _destroy: true }]
			return []
		}))
	}

	const popoverContent: Partial<PopoverContentMap> = {
		background: (context) => (
			<PatternBackgroundPopover
				client={ client }
				memberClients={ memberClients }
				directors={ directors }
				date={ context.time ?? context.date }
				firstDayOfWeek={ firstDayOfWeek }
				onSave={ (draft) => upsertEntry(draft) }
			/>
		),
		event: (event) => (
			<PatternEventPopover
				client={ client }
				memberClients={ memberClients }
				directors={ directors }
				entries={ entries }
				event={ event }
				firstDayOfWeek={ firstDayOfWeek }
				onSave={ upsertEntry }
				onDelete={ removeEntry }
			/>
		),
	}

	const handleClick = (_target: CalendarClickTarget) => false

	return (
		<Box>
			<Calendar
				defaultDate={ PATTERN_ANCHOR_MONDAY }
				defaultView={ VIEWS.weekStrip }
				views={ PATTERN_VIEWS }
				events={ events }
				localizer={ localizer }
				toolbar={ <PatternToolbar view={ view } /> }
				onViewChange={ setView }
				popoverContent={ popoverContent }
				onClick={ handleClick }
				maxEvents={ 8 }
				{ ...(dailyTotalGroups ? { dailyTotalGroups } : {}) }
				defaultTitleBuilder={ event => scheduleEventTitle(
					formatEventTitle,
					event,
					isPatternEventResources(event.resources) ? event.resources : undefined,
				) }
			/>
		</Box>
	)
}

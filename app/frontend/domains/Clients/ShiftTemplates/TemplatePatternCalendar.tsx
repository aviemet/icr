import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { Calendar, type CalendarClickTarget } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { VIEWS, type VIEW_NAMES } from "@/components/Calendar/views"

import {
	entriesToEvents,
	type PatternEntryDraft,
} from "./entryEventMapping"
import { PATTERN_ANCHOR_MONDAY } from "./patternAnchor"
import { PatternBackgroundPopover } from "./PatternBackgroundPopover"
import { PatternEventPopover } from "./PatternEventPopover"
import { createPatternLocalizer } from "./patternLocalizer"
import { PatternToolbar } from "./PatternToolbar"

const PATTERN_VIEWS = [VIEWS.week, VIEWS.weekStrip] as const

type TemplatePatternCalendarProps = {
	client: Schema.ClientsPersisted & Partial<Pick<Schema.ClientsShow, "clients_attendants" | "current_manager" | "support_contacts">>
	directors?: Schema.EmployeesPersisted[]
	entries: PatternEntryDraft[]
	onChange: (entries: PatternEntryDraft[]) => void
}

export function TemplatePatternCalendar({
	client,
	directors = [],
	entries,
	onChange,
}: TemplatePatternCalendarProps) {
	const { t } = useTranslation()
	const [view, setView] = useState<VIEW_NAMES>(VIEWS.weekStrip)
	const localizer = useMemo(() => createPatternLocalizer(), [])
	const events = useMemo(() => entriesToEvents(entries), [entries])

	const upsertEntry = (draft: PatternEntryDraft, replaceId?: string | number) => {
		const next = [...entries]
		const matchIndex = next.findIndex(entry => {
			if(draft.id && entry.id) return entry.id === draft.id
			if(replaceId === undefined) return false
			const eventId = entry.id ?? `draft-${entry.day_of_week}-${entry.starts_at}`
			return String(eventId) === String(replaceId)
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
			const matches = (target.id && entry.id)
				? entry.id === target.id
				: String(currentId) === String(eventId)
			if(!matches) return [entry]
			if(entry.id) return [{ ...entry, _destroy: true }]
			return []
		}))
	}

	const popoverContent: Partial<PopoverContentMap> = {
		background: (context) => (
			<PatternBackgroundPopover
				client={ client }
				directors={ directors }
				date={ context.time ?? context.date }
				onSave={ (draft) => upsertEntry(draft) }
			/>
		),
		event: (event) => (
			<PatternEventPopover
				client={ client }
				directors={ directors }
				event={ event }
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
				showDailyTotals={ false }
				maxEvents={ 8 }
				defaultTitleBuilder={ ({ open, title }) => (open ? t("views.clients.schedule.popover.open_shift") : title) }
			/>
		</Box>
	)
}

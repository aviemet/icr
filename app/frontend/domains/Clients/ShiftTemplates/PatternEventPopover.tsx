import { Box } from "@/components"
import { type BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { DEFAULT_SERVICE_TYPE_SLUG } from "@/domains/Clients/schedule/EventForm/defaultServiceTypeSlug"
import { type ShiftAssigneeClient } from "@/domains/Clients/schedule/EventForm/shiftAssigneeOptions"
import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"

import {
	eventToEntryDraft,
	type PatternEntryDraft,
} from "./entryEventMapping"
import { PatternEntryForm } from "./PatternEntryForm"

type PatternEventPopoverProps = {
	client: ShiftAssigneeClient
	memberClients?: EventFormClient[]
	directors?: Schema.EmployeesPersisted[]
	entries: PatternEntryDraft[]
	event: BaseCalendarEvent
	firstDayOfWeek?: FirstDayOfWeek
	onSave: (entry: PatternEntryDraft, eventId: string | number) => void
	onDelete: (entry: PatternEntryDraft, eventId: string | number) => void
}

function draftFromEvent(event: BaseCalendarEvent, entries: PatternEntryDraft[]): PatternEntryDraft {
	const resources = event.resources
	const entryId = resources && "entry" in resources && typeof resources.entry === "object" && resources.entry !== null
		&& "id" in resources.entry && typeof resources.entry.id === "string"
		? resources.entry.id
		: undefined
	const existing = entryId ? entries.find(entry => entry.id === entryId) : undefined
	if(existing) return existing

	const eventId = String(event.id).replace(/-wrap$/, "")
	const byPaintedId = entries.find((entry, index) => {
		const currentId = entry.id ?? `draft-${index}-${entry.day_of_week}-${entry.starts_at}`
		return currentId === eventId || String(event.id).startsWith(currentId)
	})
	if(byPaintedId) return byPaintedId

	return eventToEntryDraft(event, { service_type_id: DEFAULT_SERVICE_TYPE_SLUG })
}

export function PatternEventPopover({
	client,
	memberClients,
	directors = [],
	entries,
	event,
	firstDayOfWeek = 0,
	onSave,
	onDelete,
}: PatternEventPopoverProps) {
	const { closePopover } = useCalendarContext()
	const draft = draftFromEvent(event, entries)

	return (
		<Box p="sm" miw={ 280 }>
			<PatternEntryForm
				client={ client }
				memberClients={ memberClients }
				directors={ directors }
				firstDayOfWeek={ firstDayOfWeek }
				initial={ draft }
				onSave={ (next) => {
					onSave(next, event.id)
					closePopover()
				} }
				onCancel={ closePopover }
				onDelete={ () => {
					onDelete(draft, event.id)
					closePopover()
				} }
			/>
		</Box>
	)
}

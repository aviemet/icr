import { Box } from "@/components"
import { type BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"

import {
	eventToEntryDraft,
	type PatternEntryDraft,
} from "./entryEventMapping"
import { PatternEntryForm } from "./PatternEntryForm"

const DEFAULT_SERVICE_TYPE_SLUG = "regular"

type PatternEventPopoverProps = {
	client: Schema.ClientsPersisted & Partial<Pick<Schema.ClientsShow, "clients_attendants" | "current_manager" | "support_contacts">>
	directors?: Schema.EmployeesPersisted[]
	event: BaseCalendarEvent
	onSave: (entry: PatternEntryDraft, eventId: string | number) => void
	onDelete: (entry: PatternEntryDraft, eventId: string | number) => void
}

export function PatternEventPopover({
	client,
	directors = [],
	event,
	onSave,
	onDelete,
}: PatternEventPopoverProps) {
	const { closePopover } = useCalendarContext()
	const draft = eventToEntryDraft(event, { service_type_id: DEFAULT_SERVICE_TYPE_SLUG })

	return (
		<Box p="sm" miw={ 280 }>
			<PatternEntryForm
				client={ client }
				directors={ directors }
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

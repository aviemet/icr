import { Box } from "@/components"
import { useCalendarContext } from "@/components/Calendar"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { DEFAULT_SERVICE_TYPE_SLUG } from "@/domains/Clients/schedule/EventForm/defaultServiceTypeSlug"
import { type ShiftAssigneeClient } from "@/domains/Clients/schedule/EventForm/shiftAssigneeOptions"
import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"

import { type PatternEntryDraft } from "./entryEventMapping"
import { patternShiftWindow } from "./patternAnchor"
import { PatternEntryForm } from "./PatternEntryForm"

type PatternBackgroundPopoverProps = {
	client: ShiftAssigneeClient
	memberClients?: EventFormClient[]
	directors?: Schema.EmployeesPersisted[]
	date: Date
	firstDayOfWeek?: FirstDayOfWeek
	onSave: (entry: PatternEntryDraft) => void
}

export function PatternBackgroundPopover({
	client,
	memberClients,
	directors = [],
	date,
	firstDayOfWeek = 0,
	onSave,
}: PatternBackgroundPopoverProps) {
	const { closePopover } = useCalendarContext()
	const defaultClientIds = memberClients && memberClients.length > 0
		? memberClients.map(member => member.id)
		: ("id" in client && typeof client.id === "string" ? [client.id] : [])

	return (
		<Box p="sm" miw={ 280 }>
			<PatternEntryForm
				client={ client }
				memberClients={ memberClients }
				directors={ directors }
				firstDayOfWeek={ firstDayOfWeek }
				initial={ {
					...patternShiftWindow(date),
					service_type_id: DEFAULT_SERVICE_TYPE_SLUG,
					client_ids: defaultClientIds,
				} }
				onSave={ (draft) => {
					onSave(draft)
					closePopover()
				} }
				onCancel={ closePopover }
			/>
		</Box>
	)
}

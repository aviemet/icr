import { Box } from "@/components"
import { useCalendarContext } from "@/components/Calendar"

import { type PatternEntryDraft } from "./entryEventMapping"
import { dayOfWeekFromDate } from "./patternAnchor"
import { PatternEntryForm } from "./PatternEntryForm"

const DEFAULT_SERVICE_TYPE_SLUG = "regular"

type PatternBackgroundPopoverProps = {
	client: Schema.ClientsPersisted & Partial<Pick<Schema.ClientsShow, "clients_attendants" | "current_manager" | "support_contacts">>
	directors?: Schema.EmployeesPersisted[]
	date: Date
	onSave: (entry: PatternEntryDraft) => void
}

export function PatternBackgroundPopover({
	client,
	directors = [],
	date,
	onSave,
}: PatternBackgroundPopoverProps) {
	const { closePopover } = useCalendarContext()

	return (
		<Box p="sm" miw={ 280 }>
			<PatternEntryForm
				client={ client }
				directors={ directors }
				initial={ {
					day_of_week: dayOfWeekFromDate(date),
					service_type_id: DEFAULT_SERVICE_TYPE_SLUG,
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

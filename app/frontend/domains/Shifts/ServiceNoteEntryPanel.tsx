import { Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { type ShiftNoteEntry } from "@/queries/shifts"

import { ServiceNoteEditor } from "./ServiceNoteEditor"
import { ServiceNoteReadout } from "./ServiceNoteReadout"

interface ServiceNoteEntryPanelProps {
	shiftId: string
	entry: ShiftNoteEntry
	editable: boolean
	onCancel?: () => void
	onSaved?: () => void
}

export function ServiceNoteEntryPanel({ shiftId, entry, editable, onCancel, onSaved }: ServiceNoteEntryPanelProps) {
	const { t } = useTranslation()
	const note = entry.shift_note
	const persisted = Boolean(note.id)

	return (
		<Stack gap="md">
			{ entry.legacy_note && <ServiceNoteReadout note={ entry.legacy_note } legacy /> }
			{ editable && entry.can_edit
				? (
					<ServiceNoteEditor
						key={ `${note.id ?? "new"}-${note.updated_at ?? ""}` }
						shiftId={ shiftId }
						entry={ entry }
						onCancel={ onCancel }
						onSaved={ onSaved }
					/>
				)
				: (persisted || !entry.legacy_note) && (
					<Stack gap="xs">
						<ServiceNoteReadout note={ note } />
						{ note.status === "submitted" && editable && (
							<Text size="xs" c="dimmed">{ t("views.shifts.note.locked") }</Text>
						) }
					</Stack>
				) }
		</Stack>
	)
}

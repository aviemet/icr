import { useTranslation } from "react-i18next"

import { Button, Group, Link, Stack, Text } from "@/components"
import { Routes } from "@/lib"
import { useShiftNotes } from "@/queries/shifts"

import { ServiceNoteEntryPanel } from "./ServiceNoteEntryPanel"
import { ServiceNoteTabs } from "./ServiceNoteTabs"

interface NotePopoverEditorProps {
	shiftId: string
	onCancel: () => void
	onSuccess: () => void
}

export function NotePopoverEditor({ shiftId, onCancel, onSuccess }: NotePopoverEditorProps) {
	const { t } = useTranslation()
	const { data, isLoading, isError } = useShiftNotes({ shiftId })

	if(isLoading) {
		return <Text size="sm" c="dimmed">{ t("views.shifts.note.loading") }</Text>
	}

	if(isError || !data || !data.notes.some(entry => entry.can_edit)) {
		return (
			<Stack gap="xs">
				<Text size="sm" c="dimmed">{ t("views.shifts.note.unavailable") }</Text>
				<Group>
					<Button size="compact-xs" variant="light" onClick={ onCancel }>
						{ t("views.shifts.note.back") }
					</Button>
				</Group>
			</Stack>
		)
	}

	return (
		<Stack gap="sm">
			<Group justify="space-between" align="center">
				<Text fw={ 600 } size="sm">{ t("views.shifts.note.title") }</Text>
				<Link href={ Routes.shift(shiftId) } size="xs">
					{ t("views.shifts.show.details_link") }
				</Link>
			</Group>
			<ServiceNoteTabs entries={ data.notes }>
				{ entry => (
					<ServiceNoteEntryPanel
						shiftId={ shiftId }
						entry={ entry }
						editable
						onCancel={ onCancel }
						onSaved={ onSuccess }
					/>
				) }
			</ServiceNoteTabs>
		</Stack>
	)
}

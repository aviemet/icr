import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { NotePopoverEditorForm } from "@/domains/Shifts/NotePopoverEditorForm"
import { useShiftNote } from "@/queries/shifts"

interface NotePopoverEditorProps {
	shiftId: string
	onCancel: () => void
	onSuccess: () => void
}

export function NotePopoverEditor({ shiftId, onCancel, onSuccess }: NotePopoverEditorProps) {
	const { t } = useTranslation()
	const { data, isLoading, isError } = useShiftNote({ shiftId })

	if(isLoading) {
		return <Text size="sm" c="dimmed">{ t("views.shifts.note.loading") }</Text>
	}

	if(isError || !data) {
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

	if(!data.can_edit) {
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
		<NotePopoverEditorForm
			key={ `${shiftId}-${data.shift_note.status}-${data.shift_note.updated_at ?? ""}` }
			shiftId={ shiftId }
			initialBody={ data.shift_note.body ?? "" }
			onCancel={ onCancel }
			onSuccess={ onSuccess }
		/>
	)
}

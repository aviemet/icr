import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, RichTextEditor, Stack, Text } from "@/components"
import { Routes } from "@/lib"
import { useUpdateShiftNote } from "@/queries/shifts"

interface NotePopoverEditorFormProps {
	shiftId: string
	initialBody: string
	onCancel: () => void
	onSuccess: () => void
}

export function NotePopoverEditorForm({ shiftId, initialBody, onCancel, onSuccess }: NotePopoverEditorFormProps) {
	const { t } = useTranslation()
	const [body, setBody] = useState(initialBody)
	const updateNote = useUpdateShiftNote({ params: { shiftId }, onSuccess })

	const saveWithStatus = (status: string) => {
		updateNote.mutate({ body, status })
	}

	return (
		<Stack gap="sm">
			<Group justify="space-between" align="center">
				<Text fw={ 600 } size="sm">{ t("views.shifts.note.body_label") }</Text>
				<Link href={ Routes.shift(shiftId) } size="xs">
					{ t("views.shifts.show.details_link") }
				</Link>
			</Group>
			<RichTextEditor
				toolbar={ false }
				onChange={ setBody }
			>
				{ body }
			</RichTextEditor>
			{ updateNote.isError && (
				<Text size="sm" c="red">{ t("views.shifts.note.save_failed") }</Text>
			) }
			<Group justify="flex-end">
				<Button size="compact-xs" variant="subtle" onClick={ onCancel } disabled={ updateNote.isPending }>
					{ t("views.shifts.note.cancel") }
				</Button>
				<Button
					size="compact-xs"
					variant="default"
					loading={ updateNote.isPending }
					onClick={ () => saveWithStatus("draft") }
				>
					{ t("views.shifts.note.save_draft") }
				</Button>
				<Button
					size="compact-xs"
					loading={ updateNote.isPending }
					onClick={ () => saveWithStatus("submitted") }
				>
					{ t("views.shifts.note.submit") }
				</Button>
			</Group>
		</Stack>
	)
}

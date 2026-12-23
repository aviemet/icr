import { Grid } from "@mantine/core"
import { isAxiosError } from "axios"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Collapse, Group, RichTextEditor, Stack, Text } from "@/components"
import { Checkbox, Switch, Textarea } from "@/components/Inputs"
import { useUpdateShiftNote, type ShiftNoteEntry, type UpdateShiftNoteVariables } from "@/queries/shifts"

interface ServiceNoteEditorProps {
	shiftId: string
	entry: ShiftNoteEntry
	onCancel?: () => void
	onSaved?: () => void
}

type ServiceNoteErrors = Partial<Record<keyof UpdateShiftNoteVariables, string[]>>

function serverErrors(error: unknown): ServiceNoteErrors {
	if(isAxiosError<{ errors?: ServiceNoteErrors }>(error)) {
		return error.response?.data?.errors ?? {}
	}
	return {}
}

export function ServiceNoteEditor({ shiftId, entry, onCancel, onSaved }: ServiceNoteEditorProps) {
	const { t } = useTranslation()
	const note = entry.shift_note
	const [body, setBody] = useState(note.body ?? "")
	const [clientResponse, setClientResponse] = useState(note.client_response ?? "")
	const [concernReported, setConcernReported] = useState(note.concern_reported)
	const [followUpNotes, setFollowUpNotes] = useState(note.follow_up_notes ?? "")
	const [attestation, setAttestation] = useState(false)
	const updateNote = useUpdateShiftNote({ params: { shiftId }, onSuccess: () => onSaved?.() })

	const errors = serverErrors(updateNote.error)
	const firstError = (field: keyof UpdateShiftNoteVariables) => errors[field]?.[0]

	const save = (status: UpdateShiftNoteVariables["status"]) => {
		updateNote.mutate({
			client_id: entry.client_id,
			body,
			client_response: clientResponse,
			concern_reported: concernReported,
			follow_up_notes: concernReported ? followUpNotes : "",
			status,
			attestation: status === "submitted" && attestation,
		})
	}

	return (
		<Stack gap="sm">
			<Stack gap={ 4 }>
				<Text fw={ 600 } size="sm">{ t("views.shifts.note.body_label") }</Text>
				<RichTextEditor toolbar={ false } onChange={ setBody }>
					{ body }
				</RichTextEditor>
				{ firstError("body") && <Text size="xs" c="red">{ firstError("body") }</Text> }
			</Stack>
			<Grid>
				<Grid.Col span={ 12 }>
					<Textarea
						label={ t("views.shifts.note.client_response_label") }
						placeholder={ t("views.shifts.note.client_response_placeholder") }
						autosize
						minRows={ 2 }
						value={ clientResponse }
						onChange={ event => setClientResponse(event.currentTarget.value) }
						error={ firstError("client_response") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Switch
						label={ t("views.shifts.note.concern_label") }
						checked={ concernReported }
						onChange={ event => setConcernReported(event.currentTarget.checked) }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Collapse expanded={ concernReported } transitionDuration={ 200 }>
						<Textarea
							label={ t("views.shifts.note.follow_up_label") }
							placeholder={ t("views.shifts.note.follow_up_placeholder") }
							autosize
							minRows={ 2 }
							value={ followUpNotes }
							onChange={ event => setFollowUpNotes(event.currentTarget.value) }
							error={ firstError("follow_up_notes") }
						/>
					</Collapse>
				</Grid.Col>
				{ entry.attestation_required && (
					<Grid.Col span={ 12 }>
						<Checkbox
							label={ t("views.shifts.note.attestation_label") }
							checked={ attestation }
							onChange={ event => setAttestation(event.currentTarget.checked) }
							error={ firstError("attestation") }
						/>
					</Grid.Col>
				) }
			</Grid>
			{ updateNote.isError && Object.keys(errors).length === 0 && (
				<Text size="sm" c="red">{ t("views.shifts.note.save_failed") }</Text>
			) }
			<Group justify="flex-end" gap="xs">
				{ onCancel && (
					<Button size="compact-sm" variant="subtle" onClick={ onCancel } disabled={ updateNote.isPending }>
						{ t("views.shifts.note.cancel") }
					</Button>
				) }
				<Button size="compact-sm" variant="default" loading={ updateNote.isPending } onClick={ () => save("draft") }>
					{ t("views.shifts.note.save_draft") }
				</Button>
				<Button
					size="compact-sm"
					loading={ updateNote.isPending }
					disabled={ entry.attestation_required && !attestation }
					onClick={ () => save("submitted") }
				>
					{ t("views.shifts.note.submit") }
				</Button>
			</Group>
		</Stack>
	)
}

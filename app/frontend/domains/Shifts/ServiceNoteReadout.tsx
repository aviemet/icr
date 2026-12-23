import { Badge, Group, Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { DangerousHtml } from "@/components"

interface ServiceNoteReadoutProps {
	note: Schema.ShiftNote
	legacy?: boolean
}

function renderNoteText(value: string) {
	return value.includes("<")
		? <DangerousHtml>{ value }</DangerousHtml>
		: <Text size="sm" style={ { whiteSpace: "pre-wrap" } }>{ value }</Text>
}

export function ServiceNoteReadout({ note, legacy = false }: ServiceNoteReadoutProps) {
	const { t } = useTranslation()
	const body = note.body ?? ""
	const clientResponse = note.client_response ?? ""
	const followUp = note.follow_up_notes ?? ""

	if(!body && !clientResponse && !followUp) {
		return <Text size="sm" c="dimmed">{ t("views.shifts.note.empty") }</Text>
	}

	return (
		<Stack gap="sm">
			{ (legacy || note.submitted_late) && (
				<Group gap="xs">
					{ legacy && <Badge size="sm" variant="light" color="gray">{ t("views.shifts.note.legacy_label") }</Badge> }
					{ note.submitted_late && <Badge size="sm" variant="light" color="orange">{ t("views.shifts.note.late") }</Badge> }
				</Group>
			) }
			<Stack gap={ 4 }>
				<Text fw={ 600 } size="sm">{ t("views.shifts.note.body_label") }</Text>
				{ body ? renderNoteText(body) : <Text size="sm" c="dimmed">-</Text> }
			</Stack>
			{ clientResponse && (
				<Stack gap={ 4 }>
					<Text fw={ 600 } size="sm">{ t("views.shifts.note.client_response_label") }</Text>
					{ renderNoteText(clientResponse) }
				</Stack>
			) }
			{ note.concern_reported && (
				<Stack gap={ 4 }>
					<Text fw={ 600 } size="sm" c="orange">{ t("views.shifts.note.follow_up_label") }</Text>
					{ followUp ? renderNoteText(followUp) : <Text size="sm" c="dimmed">-</Text> }
				</Stack>
			) }
		</Stack>
	)
}

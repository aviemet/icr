import { useForm } from "@inertiajs/react"
import { Badge, Button, Group, Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { DangerousHtml, RichTextEditor, Section, Title } from "@/components"
import { formatter, Routes } from "@/lib"

export interface ShiftNoteContext {
	id: string
	starts_at: string | null
	ends_at: string | null
	service_type_name: string | null
	employee_name: string | null
	employee_slug: string | null
	clients: { id: string, name: string, slug: string }[]
}

interface ShiftNoteViewProps {
	shift: ShiftNoteContext
	shiftNote: Schema.ShiftNote
	canEdit: boolean
}

export function ShiftNoteView({ shift, shiftNote, canEdit }: ShiftNoteViewProps) {
	const { t } = useTranslation()
	const form = useForm({
		shift_note: {
			body: shiftNote.body ?? "",
			status: shiftNote.status || "draft",
		},
	})

	const submitWithStatus = (status: "draft" | "submitted") => {
		form.transform(data => ({
			shift_note: {
				...data.shift_note,
				status,
			},
		}))
		form.patch(Routes.shiftNote(shift.id), {
			preserveScroll: true,
		})
	}

	const clientNames = shift.clients.map(client => client.name).join(", ")
	const isSubmitted = shiftNote.status === "submitted"
	const body = shiftNote.body ?? ""
	const isHtmlBody = body.includes("<")

	return (
		<Stack gap="md">
			<Section variant="panel">
				<Group justify="space-between" align="flex-start">
					<Stack gap={ 4 }>
						<Title order={ 3 }>
							{ clientNames || t("views.shifts.note.no_client") }
						</Title>
						<Text size="sm" c="dimmed">
							{ shift.starts_at ? formatter.datetime.dateShort(shift.starts_at) : "" }
							{ shift.starts_at && shift.ends_at
								? ` | ${formatter.datetime.timeShort(shift.starts_at)} - ${formatter.datetime.timeShort(shift.ends_at)}`
								: "" }
						</Text>
						<Group gap="xs">
							{ shift.service_type_name && (
								<Badge variant="light" size="sm">{ shift.service_type_name }</Badge>
							) }
							{ shift.employee_name && (
								<Text size="sm" c="dimmed">{ shift.employee_name }</Text>
							) }
						</Group>
					</Stack>
					<Badge color={ isSubmitted ? "green" : "yellow" } variant="light">
						{ isSubmitted
							? t("views.shifts.note.status_submitted")
							: t("views.shifts.note.status_draft") }
					</Badge>
				</Group>
			</Section>

			<Section variant="panel">
				{ canEdit
					? (
						<Stack gap="md">
							<Stack gap="xs">
								<Text fw={ 600 } size="sm">{ t("views.shifts.note.body_label") }</Text>
								<RichTextEditor
									onChange={ (value) => form.setData("shift_note", {
										...form.data.shift_note,
										body: value,
									}) }
								>
									{ form.data.shift_note.body }
								</RichTextEditor>
								{ form.errors["shift_note.body"] && (
									<Text size="xs" c="red">{ form.errors["shift_note.body"] }</Text>
								) }
							</Stack>
							<Group justify="flex-end" gap="sm">
								<Button
									variant="default"
									loading={ form.processing }
									onClick={ () => submitWithStatus("draft") }
								>
									{ t("views.shifts.note.save_draft") }
								</Button>
								<Button
									loading={ form.processing }
									onClick={ () => submitWithStatus("submitted") }
								>
									{ t("views.shifts.note.submit") }
								</Button>
							</Group>
						</Stack>
					)
					: (
						<Stack gap="xs">
							<Text fw={ 600 } size="sm">{ t("views.shifts.note.body_label") }</Text>
							{ body
								? isHtmlBody
									? <DangerousHtml>{ body }</DangerousHtml>
									: <Text size="sm" style={ { whiteSpace: "pre-wrap" } }>{ body }</Text>
								: (
									<Text size="sm" c="dimmed">{ t("views.shifts.note.empty") }</Text>
								) }
						</Stack>
					) }
			</Section>
		</Stack>
	)
}

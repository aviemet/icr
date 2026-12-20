import { useTranslation } from "react-i18next"

import { Button, DangerousHtml, Group, Link, Stack, Text } from "@/components"
import { Routes } from "@/lib"
import { useShiftNote } from "@/queries/shifts"

interface NotePopoverViewerProps {
	shiftId: string
	onBack: () => void
}

export function NotePopoverViewer({ shiftId, onBack }: NotePopoverViewerProps) {
	const { t } = useTranslation()
	const { data, isLoading, isError } = useShiftNote({ shiftId })

	const body = data?.shift_note.body ?? ""
	const isHtml = body.includes("<")

	return (
		<Stack gap="xs">
			<Group justify="space-between">
				<Text fw={ 600 } size="sm">{ t("views.shifts.note.body_label") }</Text>
				<Group gap="xs">
					<Link href={ Routes.shift(shiftId) } size="xs">
						{ t("views.shifts.show.details_link") }
					</Link>
					<Button size="compact-xs" variant="light" onClick={ onBack }>
						{ t("views.shifts.note.back") }
					</Button>
				</Group>
			</Group>
			{ isLoading && <Text size="sm" c="dimmed">{ t("views.shifts.note.loading") }</Text> }
			{ isError && <Text size="sm" c="dimmed">{ t("views.shifts.note.unavailable") }</Text> }
			{ !isLoading && !isError && (
				body
					? isHtml
						? <DangerousHtml>{ body }</DangerousHtml>
						: <Text size="sm" style={ { whiteSpace: "pre-wrap" } }>{ body }</Text>
					: <Text size="sm" c="dimmed">{ t("views.shifts.note.empty") }</Text>
			) }
		</Stack>
	)
}

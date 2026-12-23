import { Badge, Group } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Button, Link } from "@/components"
import { Routes } from "@/lib"

interface ShiftNoteButtonProps {
	shiftId: string
	noteStatus: string
	notesAllowed: boolean
	canWrite?: boolean
	requiredMissing?: boolean
	submittedLate?: boolean
	onPress?: () => void
}

export function ShiftNoteButton({
	shiftId,
	noteStatus,
	notesAllowed,
	canWrite = true,
	requiredMissing = false,
	submittedLate = false,
	onPress,
}: ShiftNoteButtonProps) {
	const { t } = useTranslation()
	const hasNote = noteStatus === "draft" || noteStatus === "submitted"
	const writable = canWrite && notesAllowed

	if(!shiftId || (!writable && !hasNote && !requiredMissing)) return null

	const label = !hasNote
		? writable ? t("views.shifts.note.add_note") : t("views.shifts.note.required_missing")
		: noteStatus === "draft" && writable
			? t("views.shifts.note.edit_note")
			: t("views.shifts.note.view_note")

	const color = requiredMissing
		? "red"
		: noteStatus === "submitted" ? "green" : noteStatus === "draft" ? "yellow" : "gray"

	const control = onPress
		? (
			<Button
				variant="light"
				size="compact-xs"
				color={ color }
				onClick={ onPress }
			>
				{ label }
			</Button>
		)
		: (
			<Link
				href={ Routes.shift(shiftId) }
				as="button"
				buttonProps={ {
					variant: "light",
					size: "compact-xs",
					color,
				} }
			>
				{ label }
			</Link>
		)

	if(!submittedLate) return control

	return (
		<Group gap={ 4 } wrap="nowrap">
			{ control }
			<Badge size="xs" variant="light" color="orange">{ t("views.shifts.note.late") }</Badge>
		</Group>
	)
}

import { useTranslation } from "react-i18next"

import { Button, Link } from "@/components"
import { Routes } from "@/lib"

interface ShiftNoteButtonProps {
	shiftId: string
	noteStatus: string
	notesAllowed: boolean
	canWrite?: boolean
	onPress?: () => void
}

export function ShiftNoteButton({ shiftId, noteStatus, notesAllowed, canWrite = true, onPress }: ShiftNoteButtonProps) {
	const { t } = useTranslation()
	const hasNote = noteStatus === "draft" || noteStatus === "submitted"
	const writable = canWrite && notesAllowed

	if(!shiftId || (!writable && !hasNote)) return null

	const label = !hasNote
		? t("views.shifts.note.add_note")
		: noteStatus === "draft" && writable
			? t("views.shifts.note.edit_note")
			: t("views.shifts.note.view_note")

	const color = noteStatus === "submitted" ? "green" : noteStatus === "draft" ? "yellow" : "gray"

	if(onPress) {
		return (
			<Button
				variant="light"
				size="compact-xs"
				color={ color }
				onClick={ onPress }
			>
				{ label }
			</Button>
		)
	}

	return (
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
}

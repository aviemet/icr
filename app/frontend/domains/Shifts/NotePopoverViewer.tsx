import { useTranslation } from "react-i18next"

import { Button, Group, Link, Stack, Text } from "@/components"
import { Routes } from "@/lib"
import { useShiftNotes } from "@/queries/shifts"

import { ServiceNoteEntryPanel } from "./ServiceNoteEntryPanel"
import { ServiceNoteTabs } from "./ServiceNoteTabs"

interface NotePopoverViewerProps {
	shiftId: string
	onBack: () => void
}

export function NotePopoverViewer({ shiftId, onBack }: NotePopoverViewerProps) {
	const { t } = useTranslation()
	const { data, isLoading, isError } = useShiftNotes({ shiftId })

	return (
		<Stack gap="xs">
			<Group justify="space-between">
				<Text fw={ 600 } size="sm">{ t("views.shifts.note.title") }</Text>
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
			{ data && (
				<ServiceNoteTabs entries={ data.notes }>
					{ entry => <ServiceNoteEntryPanel shiftId={ shiftId } entry={ entry } editable={ false } /> }
				</ServiceNoteTabs>
			) }
		</Stack>
	)
}

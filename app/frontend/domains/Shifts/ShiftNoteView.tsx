import { router } from "@inertiajs/react"
import { Badge, Group, Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Section, Title } from "@/components"
import { formatter } from "@/lib"
import { type ShiftNoteEntry } from "@/queries/shifts"

import { ServiceNoteEntryPanel } from "./ServiceNoteEntryPanel"
import { ServiceNoteTabs } from "./ServiceNoteTabs"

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
	entries: ShiftNoteEntry[]
}

export function ShiftNoteView({ shift, entries }: ShiftNoteViewProps) {
	const { t } = useTranslation()

	const clientNames = shift.clients.map(client => client.name).join(", ")
	const allSubmitted = entries.length > 0 && entries.every(entry => entry.shift_note.status === "submitted")

	return (
		<Stack gap="md">
			<Section variant="panel">
				<Group justify="space-between" align="flex-start">
					<Stack gap={ 4 }>
						<Title order={ 3 }>
							{ t("views.shifts.note.title") }: { clientNames || t("views.shifts.note.no_client") }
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
					<Badge color={ allSubmitted ? "green" : "yellow" } variant="light">
						{ allSubmitted
							? t("views.shifts.note.status_submitted")
							: t("views.shifts.note.status_draft") }
					</Badge>
				</Group>
			</Section>

			<Section variant="panel">
				<ServiceNoteTabs entries={ entries }>
					{ entry => (
						<ServiceNoteEntryPanel
							shiftId={ shift.id }
							entry={ entry }
							editable
							onSaved={ () => router.reload({ only: ["shift_notes"] }) }
						/>
					) }
				</ServiceNoteTabs>
			</Section>
		</Stack>
	)
}

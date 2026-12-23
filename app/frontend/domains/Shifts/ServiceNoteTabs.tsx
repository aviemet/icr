import { Badge, Group } from "@mantine/core"
import { type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { Tabs } from "@/components"
import { type ShiftNoteEntry } from "@/queries/shifts"

interface ServiceNoteTabsProps {
	entries: ShiftNoteEntry[]
	children: (entry: ShiftNoteEntry) => ReactNode
}

function entryKey(entry: ShiftNoteEntry) {
	return entry.client_id ?? "team"
}

export function ServiceNoteTabs({ entries, children }: ServiceNoteTabsProps) {
	const { t } = useTranslation()

	if(entries.length <= 1) {
		return entries[0] ? children(entries[0]) : null
	}

	return (
		<Tabs defaultValue={ entryKey(entries[0]) }>
			<Tabs.List>
				{ entries.map(entry => (
					<Tabs.Tab key={ entryKey(entry) } value={ entryKey(entry) }>
						<Group gap={ 6 } wrap="nowrap">
							<span>{ entry.client_name ?? t("views.shifts.note.no_client") }</span>
							<Badge size="xs" variant="light" color={ entry.shift_note.status === "submitted" ? "green" : entry.shift_note.id ? "yellow" : "gray" }>
								{ entry.shift_note.status === "submitted"
									? t("views.shifts.note.status_submitted")
									: entry.shift_note.id
										? t("views.shifts.note.status_draft")
										: t("views.shifts.note.status_missing") }
							</Badge>
						</Group>
					</Tabs.Tab>
				)) }
			</Tabs.List>
			{ entries.map(entry => (
				<Tabs.Panel key={ entryKey(entry) } value={ entryKey(entry) } pt="sm">
					{ children(entry) }
				</Tabs.Panel>
			)) }
		</Tabs>
	)
}

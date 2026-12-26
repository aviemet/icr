import { Badge, Button, Card, Group, Stack, Text, Textarea } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ClockEntryRecord } from "./clockApi"
import { formatClockTime } from "./clockTime"

interface ActiveClockCardProps {
	clientNames: string[]
	/** Null while the clock-in is still waiting on this device. */
	entry: ClockEntryRecord | null
	submitting: boolean
	onClockOut: (note: string) => Promise<boolean>
}

export function ActiveClockCard({ clientNames, entry, submitting, onClockOut }: ActiveClockCardProps) {
	const { t } = useTranslation()
	const [note, setNote] = useState("")

	const handleClockOut = async () => {
		if(await onClockOut(note)) setNote("")
	}

	return (
		<Card withBorder padding="md">
			<Stack gap="sm">
				<Group justify="space-between">
					<Text fw={ 600 }>{ t("views.evv.clock.currently_clocked_in") }</Text>
					<Badge color="green">{ t("views.evv.clock.active") }</Badge>
				</Group>
				<Text size="sm">
					{ t("views.evv.clock.clients", { names: clientNames.join(", ") || t("views.evv.clock.team_unassigned") }) }
				</Text>
				<Text size="sm" c="dimmed">
					{ entry
						? t("views.evv.clock.clocked_in_at", {
							time: formatClockTime(entry.clocked_in_at),
							geofence: t(`views.evv.geofence.${entry.clock_in_geofence_status}`),
						})
						: t("views.evv.clock.clock_in_saved") }
				</Text>
				<Textarea
					label={ t("views.evv.clock.optional_note") }
					placeholder={ t("views.evv.clock.optional_note_placeholder") }
					value={ note }
					onChange={ (event) => setNote(event.currentTarget.value) }
				/>
				<Button color="red" loading={ submitting } onClick={ () => void handleClockOut() }>
					{ t("views.evv.clock.clock_out") }
				</Button>
			</Stack>
		</Card>
	)
}

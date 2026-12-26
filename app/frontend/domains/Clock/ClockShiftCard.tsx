import { Badge, Button, Card, Group, Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { ClockShiftRecord } from "./clockApi"
import { formatClockTime } from "./clockTime"
import { OfflinePunch } from "./offlineQueue"
import { hasWaiting } from "./pendingPunches"

interface ClockShiftCardProps {
	shift: ClockShiftRecord
	punches: OfflinePunch[]
	isClockedInElsewhere: boolean
	submitting: boolean
	onClockIn: () => void
}

export function ClockShiftCard({ shift, punches, isClockedInElsewhere, submitting, onClockIn }: ClockShiftCardProps) {
	const { t } = useTranslation()
	const entry = shift.clock_entry
	const clockInWaiting = hasWaiting(punches, "clock_in", shift.id)
	const clockOutWaiting = hasWaiting(punches, "clock_out", shift.id)
	const hasEnded = shift.ends_at !== null && new Date(shift.ends_at) < new Date()
	const canClockIn = !entry && !hasEnded && !clockInWaiting && !isClockedInElsewhere
	const opensLater = new Date(shift.clock_in_opens_at) > new Date()

	return (
		<Card withBorder padding="md">
			<Group justify="space-between" align="flex-start">
				<Stack gap={ 4 }>
					<Text fw={ 600 }>
						{ formatClockTime(shift.starts_at) } - { formatClockTime(shift.ends_at) }
					</Text>
					<Text size="sm">
						{ shift.client_names.join(", ") || t("views.evv.no_client") }
						{ shift.service_type_name ? ` - ${shift.service_type_name}` : "" }
					</Text>
					{ entry && (
						<Text size="xs" c="dimmed">
							{ t("views.evv.clock.actual", {
								start: formatClockTime(entry.effective_starts_at),
								end: formatClockTime(entry.effective_ends_at),
								status: t(`views.evv.statuses.${entry.status}`),
							}) }
						</Text>
					) }
					{ canClockIn && opensLater && (
						<Text size="xs" c="dimmed">
							{ t("views.evv.clock.opens_at", { time: formatClockTime(shift.clock_in_opens_at) }) }
						</Text>
					) }
				</Stack>

				{ canClockIn && (
					<Button loading={ submitting } onClick={ onClockIn }>
						{ t("views.evv.clock.clock_in") }
					</Button>
				) }
				{ clockOutWaiting && <Badge color="yellow">{ t("views.evv.clock.clock_out_saved") }</Badge> }
				{ clockInWaiting && !clockOutWaiting && <Badge color="yellow">{ t("views.evv.clock.clock_in_saved") }</Badge> }
				{ entry && !clockOutWaiting && (
					<Badge color={ entry.status === "verified" ? "green" : entry.status === "needs_review" ? "yellow" : "blue" }>
						{ t(`views.evv.statuses.${entry.status}`) }
					</Badge>
				) }
			</Group>
		</Card>
	)
}

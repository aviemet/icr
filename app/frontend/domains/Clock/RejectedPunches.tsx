import { Button, Card, Group, Stack, Text, Title } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { formatClockDateTime } from "./clockTime"
import { OfflinePunch } from "./offlineQueue"

interface RejectedPunchesProps {
	punches: OfflinePunch[]
	onDismiss: (punchId: string) => void
}

export function RejectedPunches({ punches, onDismiss }: RejectedPunchesProps) {
	const { t } = useTranslation()
	const rejected = punches.filter(punch => punch.rejection !== undefined)
	if(rejected.length === 0) return null

	return (
		<Stack gap="sm">
			<Title order={ 4 }>{ t("views.evv.clock.rejected_title") }</Title>
			{ rejected.map(punch => (
				<Card key={ punch.id } withBorder padding="md">
					<Group justify="space-between" align="flex-start">
						<div>
							<Text fw={ 600 }>
								{ t(`views.evv.clock.rejected_${punch.action}`, { time: formatClockDateTime(punch.timestamp) }) }
							</Text>
							<Text size="sm" c="red">{ punch.rejection }</Text>
						</div>
						<Button size="xs" variant="light" onClick={ () => onDismiss(punch.id) }>
							{ t("views.evv.clock.dismiss") }
						</Button>
					</Group>
				</Card>
			)) }
		</Stack>
	)
}

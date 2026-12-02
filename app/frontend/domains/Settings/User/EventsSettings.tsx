import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { formatter } from "@/lib"

type EventRow = {
	id: string
	event: string
	ip?: string | null
	created_at: string
}

interface EventsSettingsProps {
	events: EventRow[]
}

export function EventsSettings({ events }: EventsSettingsProps) {
	const { t } = useTranslation()

	if(events.length === 0) {
		return <Text c="dimmed" size="sm">{ t("views.authentication.events.empty") }</Text>
	}

	return (
		<Stack gap="sm">
			{ events.map(event => (
				<Stack key={ event.id } gap={ 2 }>
					<Text size="sm" fw={ 500 }>{ event.event }</Text>
					<Text size="sm" c="dimmed">
						{ event.ip || "-" } · { formatter.datetime.dateTimeLong(event.created_at) }
					</Text>
				</Stack>
			)) }
		</Stack>
	)
}

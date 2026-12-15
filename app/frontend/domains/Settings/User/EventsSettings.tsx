import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { formatter } from "@/lib"

export type EventRow = {
	id: string
	event: string
	ip?: string | null
	created_at: string
	user_email?: string
	detail?: string
}

interface EventsSettingsProps {
	events: EventRow[]
	emptyLabel?: string
}

export function EventsSettings({ events, emptyLabel }: EventsSettingsProps) {
	const { t } = useTranslation()

	if(events.length === 0) {
		return <Text c="dimmed" size="sm">{ emptyLabel ?? t("views.authentication.events.empty") }</Text>
	}

	return (
		<Stack gap="sm">
			{ events.map(event => (
				<Stack key={ event.id } gap={ 2 }>
					<Text size="sm" fw={ 500 }>
						{ event.user_email ? `${event.user_email}: ${event.event}` : event.event }
					</Text>
					<Text size="sm" c="dimmed">
						{ event.detail ? `${event.detail} · ` : "" }
						{ event.ip || "-" } · { formatter.datetime.dateTimeLong(event.created_at) }
					</Text>
				</Stack>
			)) }
		</Stack>
	)
}

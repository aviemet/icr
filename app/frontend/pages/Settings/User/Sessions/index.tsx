import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { EventsSettings } from "@/domains/Settings/User/EventsSettings"
import { SessionsSettings } from "@/domains/Settings/User/SessionsSettings"
import { FormBand, FormBandStack } from "@/features"
import { withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

type UserSessionsProps = {
	sessions: Array<{
		id: string
		ip?: string | null
		device_label?: string | null
		last_seen_at: string
		current?: boolean
	}>
	authentication_events: Array<{
		id: string
		event: string
		ip?: string | null
		created_at: string
	}>
}

const UserSessionsSettings = () => {
	const { t } = useTranslation()
	const {
		sessions = [],
		authentication_events = [],
	} = usePageProps() as Partial<UserSessionsProps>

	return (
		<Box>
			<FormBandStack>
				<FormBand
					title={ t("views.authentication.sessions.title") }
					description={ t("views.authentication.sessions.description") }
				>
					<SessionsSettings sessions={ sessions } />
				</FormBand>

				<FormBand
					title={ t("views.authentication.events.title") }
					description={ t("views.authentication.events.description") }
				>
					<EventsSettings events={ authentication_events } />
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(UserSessionsSettings, "settings")

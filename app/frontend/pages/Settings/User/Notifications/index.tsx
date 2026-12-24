import { Box } from "@/components"
import { NotificationPreferencesForm } from "@/domains/Settings/User/NotificationPreferencesForm"
import { withLayout } from "@/lib"

export interface UserNotificationsSettingsProps {
	rules: Schema.NotificationRulesIndex[]
	received_channels: Record<string, string[]>
}

const UserNotificationsSettings = ({ rules, received_channels }: UserNotificationsSettingsProps) => {
	return (
		<Box>
			<NotificationPreferencesForm rules={ rules } receivedChannels={ received_channels } />
		</Box>
	)
}

export default withLayout(UserNotificationsSettings, "settings")

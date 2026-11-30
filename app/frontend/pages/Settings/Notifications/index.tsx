import { Box } from "@/components"
import { NotificationsForm } from "@/domains/Settings/Notifications/Form"
import { withLayout } from "@/lib"

export interface NotificationsSettingsProps {
	settings: Schema.Setting
}

const NotificationsSettings = ({ settings }: NotificationsSettingsProps) => {
	return (
		<Box>
			<NotificationsForm settings={ settings } />
		</Box>
	)
}

export default withLayout(NotificationsSettings, "settings")

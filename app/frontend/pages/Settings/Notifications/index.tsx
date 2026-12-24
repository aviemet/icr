import { Box } from "@/components"
import { NotificationsForm } from "@/domains/Settings/Notifications/Form"
import { withLayout } from "@/lib"

export interface NotificationsSettingsProps {
	rules: Schema.NotificationRulesIndex[]
	job_title_options: Schema.EmployeeJobTitlesOptions[]
}

const NotificationsSettings = ({ rules, job_title_options }: NotificationsSettingsProps) => {
	return (
		<Box>
			<NotificationsForm rules={ rules } jobTitleOptions={ job_title_options } />
		</Box>
	)
}

export default withLayout(NotificationsSettings, "settings")

import { Box } from "@/components"
import { SchedulingAlertsForm } from "@/domains/Settings/Calendar/SchedulingAlertsForm"
import { withLayout } from "@/lib"

interface SchedulingAlertsSettingsProps {
	settings: Schema.Setting
}

const SchedulingAlertsSettings = ({ settings }: SchedulingAlertsSettingsProps) => {
	return (
		<Box>
			<SchedulingAlertsForm settings={ settings } />
		</Box>
	)
}

export default withLayout(SchedulingAlertsSettings, "settings")

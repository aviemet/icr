import { Box } from "@/components"
import { CalendarForm } from "@/domains/Settings/Calendar/Form"
import { withLayout } from "@/lib"

interface CalendarSettingsProps {
	settings: Schema.Setting
}

const CalendarSettings = ({ settings }: CalendarSettingsProps) => {
	return (
		<Box>
			<CalendarForm settings={ settings } />
		</Box>
	)
}

export default withLayout(CalendarSettings, "settings")

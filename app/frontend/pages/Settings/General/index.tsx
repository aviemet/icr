import { Box } from "@/components"
import { GeneralForm } from "@/domains/Settings/General/Form"
import { withLayout } from "@/lib"

interface GeneralSettingsProps {
	settings: Schema.Setting
}

const GeneralSettings = ({ settings }: GeneralSettingsProps) => {
	return (
		<Box>
			<GeneralForm settings={ settings } />
		</Box>
	)
}

export default withLayout(GeneralSettings, "settings")

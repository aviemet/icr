import { Box } from "@/components"
import { EvvSettingsForm } from "@/domains/Settings/Evv/EvvSettingsForm"
import { withLayout } from "@/lib"

export interface PayrollEvvSettingsProps {
	settings: Schema.Setting
}

const PayrollEvvSettings = ({ settings }: PayrollEvvSettingsProps) => {
	return (
		<Box>
			<EvvSettingsForm settings={ settings } />
		</Box>
	)
}

export default withLayout(PayrollEvvSettings, "settings")

import { Box } from "@/components"
import { IhssForm } from "@/domains/Settings/Payroll/Form/IhssForm"
import { withLayout } from "@/lib"

export interface PayrollIhssSettingsProps {
	settings: Schema.Setting
}

const PayrollIhssSettings = ({ settings }: PayrollIhssSettingsProps) => {
	return (
		<Box>
			<IhssForm settings={ settings } />
		</Box>
	)
}

export default withLayout(PayrollIhssSettings, "settings")

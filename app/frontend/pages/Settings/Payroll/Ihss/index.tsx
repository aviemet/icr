import { Box } from "@/components"
import { IhssForm } from "@/domains/Settings/Payroll/Form/IhssForm"
import { withLayout } from "@/lib"

export interface PayrollIhssSettingsProps {
	settings: Schema.Setting
	service_types?: Schema.ServiceType[]
}

const PayrollIhssSettings = ({ settings, service_types = [] }: PayrollIhssSettingsProps) => {
	return (
		<Box>
			<IhssForm settings={ settings } serviceTypes={ service_types } />
		</Box>
	)
}

export default withLayout(PayrollIhssSettings, "settings")

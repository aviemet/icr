import { Box } from "@/components"
import { ScheduleForm } from "@/domains/Settings/Payroll/Form/ScheduleForm"
import { withLayout } from "@/lib"

export interface PayrollScheduleSettingsProps {
	settings: Schema.Setting
}

const PayrollScheduleSettings = ({ settings }: PayrollScheduleSettingsProps) => {
	return (
		<Box>
			<ScheduleForm settings={ settings } />
		</Box>
	)
}

export default withLayout(PayrollScheduleSettings, "settings")

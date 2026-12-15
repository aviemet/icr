import { Box } from "@/components"
import { OvertimeExemptions } from "@/domains/Settings/Payroll/Form/OvertimeExemptions"
import { OvertimeForm } from "@/domains/Settings/Payroll/Form/OvertimeForm"
import { FormBandStack } from "@/features"
import { withLayout } from "@/lib"

export interface PayrollOvertimeSettingsProps {
	settings: Schema.Setting
	service_types: Schema.ServiceType[]
	overtime_exemptions: Schema.OvertimeExemption[]
}

const PayrollOvertimeSettings = ({
	settings,
	service_types,
	overtime_exemptions,
}: PayrollOvertimeSettingsProps) => {
	return (
		<Box>
			<FormBandStack>
				<OvertimeForm settings={ settings } />

				<OvertimeExemptions
					overtime_exemptions={ overtime_exemptions }
					service_types={ service_types }
				/>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(PayrollOvertimeSettings, "settings")

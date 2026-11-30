import { useTranslation } from "react-i18next"

import { Grid, Text } from "@/components"
import { RadioGroup, Switch } from "@/components/Inputs"

export function Ihss() {
	const { t } = useTranslation()

	const assignmentModeOptions = [
		{
			value: "shift",
			label: t("views.settings.payroll.ihss.assignment_mode_shift"),
			description: t("views.settings.payroll.ihss.assignment_mode_shift_description"),
		},
		{
			value: "period",
			label: t("views.settings.payroll.ihss.assignment_mode_period"),
			description: t("views.settings.payroll.ihss.assignment_mode_period_description"),
		},
	]

	return (
		<>
			<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
				<Switch
					name="settings.ihss_co_employer"
					label={ t("views.settings.payroll.ihss.co_employer_label") }
					description={ t("views.settings.payroll.ihss.co_employer_description") }
				/>
			</Grid.Col>
			<Grid.Col span={ { xs: 12, sm: 8, md: 6 } } mt="lg">
				<RadioGroup
					name="settings.ihss_assignment_mode"
					label={ t("views.settings.payroll.ihss.assignment_mode_label") }
					options={ assignmentModeOptions }
				/>
			</Grid.Col>
			<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
				<Text size="sm" c="dimmed">
					{ t("views.settings.payroll.ihss.authorized_hours_note") }
				</Text>
			</Grid.Col>
		</>
	)
}

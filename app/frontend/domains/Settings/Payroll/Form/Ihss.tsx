import { useTranslation } from "react-i18next"

import { Grid, Text } from "@/components"
import { MultiSelect, RadioGroup, Switch } from "@/components/Inputs"

interface IhssProps {
	serviceTypes?: Schema.ServiceType[]
}

export function Ihss({ serviceTypes = [] }: IhssProps) {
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

	const overnightOptions = serviceTypes
		.filter(serviceType => serviceType.active && serviceType.payable)
		.map(serviceType => ({
			value: serviceType.slug,
			label: serviceType.name,
		}))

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
				<MultiSelect
					name="settings.ihss_overnight_service_type_slugs"
					label={ t("views.settings.payroll.ihss.overnight_types_label") }
					description={ t("views.settings.payroll.ihss.overnight_types_description") }
					options={ overnightOptions }
					searchable
					clearable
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

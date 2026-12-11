import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Select, Switch, TextInput } from "@/components/Inputs"
import { EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { FormBand } from "@/features"

interface EmergencyPlanContactFieldsProps {
	client: Schema.ClientsShow
}

export function EmergencyPlanContactFields({ client }: EmergencyPlanContactFieldsProps) {
	const { t } = useTranslation()
	const contactOptions = (client.support_contacts ?? []).map(contact => ({
		value: contact.id,
		label: contact.name,
	}))
	const doctorOptions = (client.doctors ?? []).map(doctor => ({
		value: doctor.id,
		label: doctor.name,
	}))

	return (
		<FormBand title={ t("views.clients.show.emergency.contacts") }>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="emergency_plan.emergency_contact_1_id"
						label={ t("views.clients.show.emergency.emergency_contact_1") }
						options={ contactOptions }
						clearable
						searchable
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="emergency_plan.emergency_contact_2_id"
						label={ t("views.clients.show.emergency.emergency_contact_2") }
						options={ contactOptions }
						clearable
						searchable
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="emergency_plan.evacuation_contact_1_id"
						label={ t("views.clients.show.emergency.evacuation_contact_1") }
						options={ contactOptions }
						clearable
						searchable
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="emergency_plan.evacuation_contact_2_id"
						label={ t("views.clients.show.emergency.evacuation_contact_2") }
						options={ contactOptions }
						clearable
						searchable
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="emergency_plan.physician_id"
						label={ t("views.clients.show.emergency.physician") }
						options={ doctorOptions }
						clearable
						searchable
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<EmployeesDropdown
						name="emergency_plan.agency_contact_employee_id"
						label={ t("views.clients.show.emergency.agency_contact") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<TextInput
						name="emergency_plan.regional_center_contact_name"
						label={ t("views.clients.show.emergency.regional_center_contact_name") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<TextInput
						name="emergency_plan.regional_center_contact_phone"
						label={ t("views.clients.show.emergency.regional_center_contact_phone") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<Switch
						name="emergency_plan.include_office_emergency_number"
						label={ t("views.clients.show.emergency.include_office_emergency_number") }
					/>
				</Grid.Col>
			</Grid>
		</FormBand>
	)
}

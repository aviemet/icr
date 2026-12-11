import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Textarea, TextInput } from "@/components/Inputs"
import { FormBand } from "@/features"

export function EmergencyPlanLocationFields() {
	const { t } = useTranslation()

	return (
		<FormBand title={ t("views.clients.show.emergency.locations") }>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput
						name="emergency_plan.fire_extinguisher_location"
						label={ t("views.clients.show.emergency.fire_extinguisher_location") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput
						name="emergency_plan.fire_extinguisher_tested_by"
						label={ t("views.clients.show.emergency.fire_extinguisher_tested_by") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput
						name="emergency_plan.home_log_location"
						label={ t("views.clients.show.emergency.home_log_location") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput
						name="emergency_plan.first_aid_supplies_location"
						label={ t("views.clients.show.emergency.first_aid_supplies_location") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.directions_to_home"
						label={ t("views.clients.show.emergency.directions_to_home") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.designated_meeting_place"
						label={ t("views.clients.show.emergency.designated_meeting_place") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.other_pertinent_info"
						label={ t("views.clients.show.emergency.other_pertinent_info") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.other_evacuation_info"
						label={ t("views.clients.show.emergency.other_evacuation_info") }
					/>
				</Grid.Col>
			</Grid>
		</FormBand>
	)
}

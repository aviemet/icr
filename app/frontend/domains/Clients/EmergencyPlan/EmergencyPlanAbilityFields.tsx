import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Textarea } from "@/components/Inputs"
import { FormBand } from "@/features"

import { YesNoSelect } from "./YesNoSelect"

export function EmergencyPlanAbilityFields() {
	const { t } = useTranslation()

	return (
		<FormBand title={ t("views.clients.show.emergency.abilities") }>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect name="emergency_plan.ambulatory" label={ t("views.clients.show.emergency.ambulatory") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect name="emergency_plan.verbal" label={ t("views.clients.show.emergency.verbal") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect
						name="emergency_plan.can_provide_basic_first_aid"
						label={ t("views.clients.show.emergency.can_provide_basic_first_aid") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect
						name="emergency_plan.can_hear_fire_alarm"
						label={ t("views.clients.show.emergency.can_hear_fire_alarm") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect
						name="emergency_plan.can_use_appliances_safely"
						label={ t("views.clients.show.emergency.can_use_appliances_safely") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect name="emergency_plan.can_access_911" label={ t("views.clients.show.emergency.can_access_911") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect
						name="emergency_plan.can_access_emergency_number"
						label={ t("views.clients.show.emergency.can_access_emergency_number") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect
						name="emergency_plan.adaptive_equipment_portable"
						label={ t("views.clients.show.emergency.adaptive_equipment_portable") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<YesNoSelect
						name="emergency_plan.end_of_life_paperwork_on_file"
						label={ t("views.clients.show.emergency.end_of_life_paperwork_on_file") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.adaptive_equipment_needs"
						label={ t("views.clients.show.emergency.adaptive_equipment_needs") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.adaptive_equipment_portable_explain"
						label={ t("views.clients.show.emergency.adaptive_equipment_portable_explain") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.appliances_explain"
						label={ t("views.clients.show.emergency.appliances_explain") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.household_safety_explain"
						label={ t("views.clients.show.emergency.household_safety_explain") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.personal_care_needs"
						label={ t("views.clients.show.emergency.personal_care_needs") }
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="emergency_plan.physical_mental_health_info"
						label={ t("views.clients.show.emergency.physical_mental_health_info") }
					/>
				</Grid.Col>
			</Grid>
		</FormBand>
	)
}

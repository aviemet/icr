import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { EmergencyPlanAbilityFields } from "./EmergencyPlanAbilityFields"
import { EmergencyPlanContactFields } from "./EmergencyPlanContactFields"
import { responseDrafts, yesNoValue } from "./emergencyPlanDrafts"
import { EmergencyPlanLocationFields } from "./EmergencyPlanLocationFields"
import { EmergencyPlanResponseList } from "./EmergencyPlanResponseList"
import { EmergencyPlanReviewFields } from "./EmergencyPlanReviewFields"

interface EmergencyPlanFormProps {
	client: Schema.ClientsShow
}

function dateValue(value: Date | string | null | undefined): string {
	if(!value) return ""
	if(typeof value === "string") return value.slice(0, 10)
	return value.toISOString().slice(0, 10)
}

export function EmergencyPlanForm({ client }: EmergencyPlanFormProps) {
	const { t } = useTranslation()
	const plan = client.emergency_plan

	return (
		<Form
			action={ Routes.clientEmergencyPlan(client.slug) }
			method="put"
			initialData={ {
				emergency_plan: {
					annual_review_month: plan?.annual_review_month ? String(plan.annual_review_month) : "",
					quarterly_review_months: (plan?.quarterly_review_months ?? []).map(String),
					reviewed_on: dateValue(plan?.reviewed_on),
					ambulatory: yesNoValue(plan?.ambulatory),
					verbal: yesNoValue(plan?.verbal),
					can_provide_basic_first_aid: yesNoValue(plan?.can_provide_basic_first_aid),
					can_hear_fire_alarm: yesNoValue(plan?.can_hear_fire_alarm),
					can_use_appliances_safely: yesNoValue(plan?.can_use_appliances_safely),
					can_access_911: yesNoValue(plan?.can_access_911),
					can_access_emergency_number: yesNoValue(plan?.can_access_emergency_number),
					adaptive_equipment_portable: yesNoValue(plan?.adaptive_equipment_portable),
					end_of_life_paperwork_on_file: yesNoValue(plan?.end_of_life_paperwork_on_file),
					include_office_emergency_number: plan?.include_office_emergency_number ?? true,
					adaptive_equipment_needs: plan?.adaptive_equipment_needs ?? "",
					adaptive_equipment_portable_explain: plan?.adaptive_equipment_portable_explain ?? "",
					appliances_explain: plan?.appliances_explain ?? "",
					personal_care_needs: plan?.personal_care_needs ?? "",
					physical_mental_health_info: plan?.physical_mental_health_info ?? "",
					directions_to_home: plan?.directions_to_home ?? "",
					designated_meeting_place: plan?.designated_meeting_place ?? "",
					fire_extinguisher_location: plan?.fire_extinguisher_location ?? "",
					fire_extinguisher_tested_by: plan?.fire_extinguisher_tested_by ?? "",
					home_log_location: plan?.home_log_location ?? "",
					first_aid_supplies_location: plan?.first_aid_supplies_location ?? "",
					other_pertinent_info: plan?.other_pertinent_info ?? "",
					other_evacuation_info: plan?.other_evacuation_info ?? "",
					regional_center_contact_name: plan?.regional_center_contact_name ?? "",
					regional_center_contact_phone: plan?.regional_center_contact_phone ?? "",
					household_safety_explain: plan?.household_safety_explain ?? "",
					emergency_contact_1_id: plan?.emergency_contact_1_id ?? "",
					emergency_contact_2_id: plan?.emergency_contact_2_id ?? "",
					evacuation_contact_1_id: plan?.evacuation_contact_1_id ?? "",
					evacuation_contact_2_id: plan?.evacuation_contact_2_id ?? "",
					physician_id: plan?.physician_id ?? "",
					agency_contact_employee_id: plan?.agency_contact_employee_id ?? "",
					responses: responseDrafts(plan?.responses),
				},
			} }
		>
			<FormBandStack>
				<EmergencyPlanReviewFields />
				<EmergencyPlanAbilityFields />
				<EmergencyPlanContactFields client={ client } />
				<EmergencyPlanLocationFields />
				<EmergencyPlanResponseList />
				<Stack align="flex-start">
					<Submit>{ t("views.clients.show.emergency.save") }</Submit>
				</Stack>
			</FormBandStack>
		</Form>
	)
}

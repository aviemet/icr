import { useTranslation } from "react-i18next"

import { Presence, Stack, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { DefinitionItem, DefinitionList, FormBand, FormBandStack } from "@/features"

import { contactName, monthOptions, physicianName } from "./emergencyPlanDrafts"

interface EmergencyPlanViewProps {
	client: Schema.ClientsShow
}

function yesNoLabel(
	value: boolean | null | undefined,
	yes: string,
	no: string,
): string | null {
	if(value === true) return yes
	if(value === false) return no
	return null
}

function monthLabel(month: number | undefined): string | null {
	if(!month) return null
	return monthOptions().find(option => option.value === String(month))?.label ?? String(month)
}

export function EmergencyPlanView({ client }: EmergencyPlanViewProps) {
	const { t } = useTranslation()
	const plan = client.emergency_plan
	const yes = t("views.clients.show.emergency.yes")
	const no = t("views.clients.show.emergency.no")

	if(!plan?.id) {
		return <Text size="sm" c="dimmed">{ t("views.clients.show.emergency.empty") }</Text>
	}

	const quarterly = (plan.quarterly_review_months ?? [])
		.map(month => monthLabel(month))
		.filter((label): label is string => Boolean(label))
		.join(", ")

	return (
		<FormBandStack>
			<FormBand title={ t("views.clients.show.emergency.review") }>
				<DefinitionList>
					<DefinitionItem
						label={ t("views.clients.show.emergency.annual_review_month") }
						value={ <Presence>{ monthLabel(plan.annual_review_month) }</Presence> }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.quarterly_review_months") }
						value={ <Presence>{ quarterly }</Presence> }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.reviewed_on") }
						value={ plan.reviewed_on ? <DateTimeFormatter>{ plan.reviewed_on }</DateTimeFormatter> : null }
					/>
				</DefinitionList>
			</FormBand>

			<FormBand title={ t("views.clients.show.emergency.abilities") }>
				<DefinitionList>
					<DefinitionItem label={ t("views.clients.show.emergency.ambulatory") } value={ yesNoLabel(plan.ambulatory, yes, no) } />
					<DefinitionItem label={ t("views.clients.show.emergency.verbal") } value={ yesNoLabel(plan.verbal, yes, no) } />
					<DefinitionItem
						label={ t("views.clients.show.emergency.can_provide_basic_first_aid") }
						value={ yesNoLabel(plan.can_provide_basic_first_aid, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.can_hear_fire_alarm") }
						value={ yesNoLabel(plan.can_hear_fire_alarm, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.can_use_appliances_safely") }
						value={ yesNoLabel(plan.can_use_appliances_safely, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.can_access_911") }
						value={ yesNoLabel(plan.can_access_911, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.can_access_emergency_number") }
						value={ yesNoLabel(plan.can_access_emergency_number, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.adaptive_equipment_portable") }
						value={ yesNoLabel(plan.adaptive_equipment_portable, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.end_of_life_paperwork_on_file") }
						value={ yesNoLabel(plan.end_of_life_paperwork_on_file, yes, no) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.adaptive_equipment_needs") }
						value={ plan.adaptive_equipment_needs }
						fullWidth
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.personal_care_needs") }
						value={ plan.personal_care_needs }
						fullWidth
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.physical_mental_health_info") }
						value={ plan.physical_mental_health_info }
						fullWidth
					/>
				</DefinitionList>
			</FormBand>

			<FormBand title={ t("views.clients.show.emergency.contacts") }>
				<DefinitionList>
					<DefinitionItem
						label={ t("views.clients.show.emergency.emergency_contact_1") }
						value={ contactName(client, plan.emergency_contact_1_id) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.emergency_contact_2") }
						value={ contactName(client, plan.emergency_contact_2_id) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.evacuation_contact_1") }
						value={ contactName(client, plan.evacuation_contact_1_id) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.evacuation_contact_2") }
						value={ contactName(client, plan.evacuation_contact_2_id) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.physician") }
						value={ physicianName(client, plan.physician_id) }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.agency_contact") }
						value={ plan.agency_contact_name || client.current_manager?.person?.name }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.regional_center_contact_name") }
						value={ plan.regional_center_contact_name }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.regional_center_contact_phone") }
						value={ plan.regional_center_contact_phone }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.include_office_emergency_number") }
						value={ plan.include_office_emergency_number ? yes : no }
					/>
				</DefinitionList>
			</FormBand>

			<FormBand title={ t("views.clients.show.emergency.locations") }>
				<DefinitionList>
					<DefinitionItem
						label={ t("views.clients.show.emergency.fire_extinguisher_location") }
						value={ plan.fire_extinguisher_location }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.home_log_location") }
						value={ plan.home_log_location }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.first_aid_supplies_location") }
						value={ plan.first_aid_supplies_location }
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.designated_meeting_place") }
						value={ plan.designated_meeting_place }
						fullWidth
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.directions_to_home") }
						value={ plan.directions_to_home }
						fullWidth
					/>
					<DefinitionItem
						label={ t("views.clients.show.emergency.other_pertinent_info") }
						value={ plan.other_pertinent_info }
						fullWidth
					/>
				</DefinitionList>
			</FormBand>

			<FormBand title={ t("views.clients.show.emergency.responses") }>
				<Stack gap="sm">
					{ (plan.responses ?? []).length === 0
						? <Text size="sm" c="dimmed">{ t("views.clients.show.emergency.empty_responses") }</Text>
						: (plan.responses ?? []).map(response => (
							<DefinitionList key={ response.id }>
								<DefinitionItem
									label={ response.kind === "other"
										? (response.label || t("views.clients.show.emergency.kinds.other"))
										: t(`views.clients.show.emergency.kinds.${response.kind}`) }
									value={ response.description }
									fullWidth
								/>
							</DefinitionList>
						)) }
				</Stack>
			</FormBand>
		</FormBandStack>
	)
}

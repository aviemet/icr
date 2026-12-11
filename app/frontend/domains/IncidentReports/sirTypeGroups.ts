export interface SirTypeOption {
	value: string
	label: string
}

export interface SirTypeGroup {
	key: string
	label: string
	options: SirTypeOption[]
}

export function sirTypeLabel(value: string): string {
	for(const group of SIR_TYPE_GROUPS) {
		const match = group.options.find(option => option.value === value)
		if(match) return match.label
	}
	return value
}

export const SIR_TYPE_GROUPS: SirTypeGroup[] = [
	{
		key: "abuse",
		label: "Suspected Abuse/Exploitation",
		options: [
			{ value: "abuse_physical", label: "Physical" },
			{ value: "abuse_sexual", label: "Sexual" },
			{ value: "abuse_financial", label: "Financial" },
			{ value: "abuse_verbal_emotional", label: "Verbal/Emotional/Mental" },
			{ value: "abuse_exploitation", label: "Exploitation" },
			{ value: "abuse_isolation", label: "Isolation" },
			{ value: "abuse_restraint", label: "Physical/Mechanical/Chemical Restraint" },
		],
	},
	{
		key: "injury",
		label: "Serious Injury/Accident",
		options: [
			{ value: "injury_laceration", label: "Lacerations requiring sutures, staples, wound adhesive and other closures" },
			{ value: "injury_puncture", label: "Puncture wounds" },
			{ value: "injury_fracture", label: "Fractures" },
			{ value: "injury_dislocation", label: "Dislocations" },
			{ value: "injury_bite", label: "Bites that break the skin and require medical treatment beyond first aid" },
			{ value: "injury_bruising", label: "Bruising, contusions, or hematomas" },
			{ value: "injury_medication_error", label: "Any medication errors" },
			{ value: "injury_medication_reaction", label: "Medication reactions that require medical treatment beyond first aid" },
			{ value: "injury_burn", label: "Burns that require medical treatment beyond first aid" },
			{ value: "injury_seizure", label: "Injury resulting from a seizure" },
			{ value: "injury_aggressive_contact", label: "Any injury resulting from aggressive contact from another individual" },
			{ value: "injury_unknown_origin", label: "Injury-Unknown origin" },
			{ value: "injury_behavior_episode", label: "Injury from behavior episode" },
			{ value: "injury_pressure", label: "Pressure injuries stage two or greater or unstageable" },
			{ value: "injury_head", label: "Any head injury including concussions requiring medical attention" },
			{ value: "injury_other", label: "Other injury" },
		],
	},
	{
		key: "crime",
		label: "Victim of Crime",
		options: [
			{ value: "crime_robbery", label: "Robbery" },
			{ value: "crime_aggravated_assault", label: "Aggravated assault" },
			{ value: "crime_burglary", label: "Burglary" },
			{ value: "crime_rape", label: "Rape including attempted rape" },
			{ value: "crime_simple_assault", label: "Simple assault" },
			{ value: "crime_battery", label: "Battery" },
			{ value: "crime_fraud", label: "Fraud" },
			{ value: "crime_identity_theft", label: "Identity or credit theft" },
			{ value: "crime_homicide", label: "Attempted or actual homicide/manslaughter" },
			{ value: "crime_human_trafficking", label: "Human trafficking" },
			{ value: "crime_stalking", label: "Stalking" },
			{ value: "crime_hate", label: "Hate Crime" },
			{ value: "crime_larceny", label: "Larceny" },
			{ value: "crime_other", label: "Other crime" },
		],
	},
	{
		key: "neglect",
		label: "Suspected Neglect",
		options: [
			{ value: "neglect_hygiene", label: "Failure to assist in personal hygiene, provision of food, fluids, clothing, shelter" },
			{ value: "neglect_malnutrition", label: "Failure to prevent malnutrition or dehydration" },
			{ value: "neglect_medical_care", label: "Failure to provide medical care and mental health needs" },
			{ value: "neglect_safety_hazards", label: "Failure to protect from health and safety hazards" },
			{ value: "neglect_falls", label: "Failing to prevent two or more falls within a 30-day period" },
			{ value: "neglect_reasonable_care", label: "Failure to exercise a reasonable degree of care" },
			{ value: "neglect_abandonment", label: "Abandonment" },
		],
	},
	{
		key: "hospital",
		label: "Unplanned or Unscheduled Hospitalization",
		options: [
			{ value: "hospital_respiratory", label: "Respiratory illness" },
			{ value: "hospital_seizure", label: "Seizure-related" },
			{ value: "hospital_cardiac", label: "Cardiac related" },
			{ value: "hospital_infection", label: "Internal infections" },
			{ value: "hospital_diabetes", label: "Diabetes/Diabetes related complications" },
			{ value: "hospital_wound", label: "Wound/skin care" },
			{ value: "hospital_nutrition", label: "Nutritional deficiencies" },
			{ value: "hospital_bowel", label: "Bowel obstruction" },
			{ value: "hospital_nutrition_alt", label: "Nutritional deficiencies" },
			{ value: "hospital_er_five_days", label: "Any stay in the hospital ER lasting five days or more" },
			{ value: "hospital_er_emergency", label: "Medical emergency (ER)" },
			{ value: "hospital_other", label: "Other hospitalization" },
			{ value: "hospital_psych", label: "Involuntary psychiatric admission" },
		],
	},
	{
		key: "universal",
		label: "Always Reportable",
		options: [
			{ value: "missing_person", label: "Missing Person" },
			{ value: "death", label: "Death" },
		],
	},
	{
		key: "other",
		label: "Other",
		options: [
			{ value: "other_rights", label: "Violation of Rights" },
			{ value: "other_disease", label: "Disease outbreak" },
			{ value: "other_fire", label: "Fire" },
			{ value: "other_suicide", label: "Suicide attempt" },
			{ value: "other_property", label: "Property damage" },
			{ value: "other_sexual", label: "Other sexual incident" },
			{ value: "other_absence", label: "Unplanned Absence" },
			{ value: "other_restraint", label: "Restraint" },
			{ value: "other_aggression_self", label: "Aggressive act to self" },
			{ value: "other_aggression_consumer", label: "Aggressive act to another consumer" },
			{ value: "other_aggression_staff", label: "Aggressive act to staff" },
			{ value: "other_aggression_from_consumer", label: "Aggressive act from another consumer" },
			{ value: "other_unlisted", label: "Other" },
		],
	},
]

import { type StepUpState } from "@/features/Mar"

export interface MedPassClientOption {
	id: string
	slug: string
	name: string
	on_shift: boolean
}

export interface MedPassAllergy {
	id: string
	name: string
	severity: string | null
	reaction: string | null
}

export interface MedPassClient {
	id: string
	slug: string
	name: string
	dob: string | null
	portrait_url: string | null
	allergies: MedPassAllergy[]
}

export interface MedPassPrescription {
	id: string
	medication_name: string | null
	generic_name: string | null
	amount: number | null
	amount_unit: string | null
	route: string | null
	administration_mode: Schema.Prescription["administration_mode"]
	controlled: boolean
	controlled_schedule: Schema.Prescription["controlled_schedule"] | null
	prn: boolean
	active: boolean
	prn_indication: string | null
	prn_min_interval_minutes: number | null
	prn_max_doses_per_day: number | null
	prn_next_allowed_at: string | null
	prn_given_today: number
	instructions: string | null
	track_inventory: boolean
	units_per_dose: number
	on_hand: number | null
}

export interface MedPassGate {
	allowed: boolean
	message: string | null
	off_shift: boolean
}

export interface MedPassSettings {
	witness_controlled_administration: boolean
	void_grace_minutes: number
	late_entry_limit_hours: number
}

export interface MedPassPayload {
	clients: MedPassClientOption[]
	client: MedPassClient | null
	prescriptions: MedPassPrescription[]
	doses: Schema.MarDosesBoard[]
	prn_administrations: Schema.MarAdministrationsPersisted[]
	countable_prescription_ids: string[]
	recent_counts: Schema.MarCountsPersisted[]
	witness_options: Schema.EmployeesMember[]
	gate: MedPassGate
	step_up: StepUpState
	settings: MedPassSettings
	current_employee_id: string | null
	now: string
}

export interface DoseGroups {
	attention: Schema.MarDosesBoard[]
	upcoming: Schema.MarDosesBoard[]
	completed: Schema.MarDosesBoard[]
}

export const groupDoses = (doses: Schema.MarDosesBoard[], now: Date): DoseGroups => {
	const time = now.getTime()
	return doses.reduce<DoseGroups>((groups, dose) => {
		const opensAt = new Date(dose.window_starts_at).getTime()
		if(dose.status === "pending" && opensAt <= time) {
			groups.attention.push(dose)
		} else if(dose.status === "missed" && !dose.reviewed_at) {
			groups.attention.push(dose)
		} else if(dose.status === "pending") {
			groups.upcoming.push(dose)
		} else {
			groups.completed.push(dose)
		}
		return groups
	}, { attention: [], upcoming: [], completed: [] })
}

export const effectiveAdministration = (dose: Schema.MarDosesBoard) => {
	return dose.administrations.find(administration => !administration.voided_at)
}

export const doseLabel = (prescription: Pick<MedPassPrescription, "amount" | "amount_unit">) => {
	if(prescription.amount === null) return ""
	return [prescription.amount, prescription.amount_unit].filter(value => value !== null && value !== "").join(" ")
}

export const canVoid = (
	administration: Schema.MarAdministrationsPersisted,
	options: { canReview: boolean, currentEmployeeId: string | null, graceMinutes: number, now: Date },
) => {
	if(administration.voided_at) return false
	if(options.canReview) return true
	if(administration.administered_by_id !== options.currentEmployeeId) return false
	if(!administration.created_at) return false
	const recordedAt = new Date(administration.created_at).getTime()
	return options.now.getTime() - recordedAt <= options.graceMinutes * 60 * 1000
}

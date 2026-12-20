import { type StepUpState } from "@/features/Mar"

export interface MedicationAccess {
	view_mar: boolean
	manage_orders: boolean
	receive_supply: boolean
	adjust_supply: boolean
	review: boolean
	med_pass: boolean
}

export interface MedicationProps {
	medication_access?: MedicationAccess
	pharmacy_options?: Schema.PharmaciesOptions[]
	witness_options?: Schema.EmployeesMember[]
	step_up?: StepUpState
}

export const NO_MEDICATION_ACCESS: MedicationAccess = {
	view_mar: false,
	manage_orders: false,
	receive_supply: false,
	adjust_supply: false,
	review: false,
	med_pass: false,
}

export const UNVERIFIED_STEP_UP: StepUpState = { verified: false, expires_at: null }

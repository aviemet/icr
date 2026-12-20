import { type StepUpState } from "@/features/Mar"

export const OVERSIGHT_TABS = ["overdue", "missed", "discrepancies", "prn_follow_ups", "low_supply"] as const

export type OversightTab = typeof OVERSIGHT_TABS[number]

export type OversightCounts = Record<OversightTab, number>

export interface OversightClient {
	id: string
	slug: string
	name: string
}

export interface DoseQueueRow {
	kind: "dose"
	id: string
	client: OversightClient
	medication_name: string | null
	dose: Schema.MarDosesBoard
}

export interface DiscrepancyQueueRow {
	kind: "discrepancy"
	id: string
	client: OversightClient
	medication_name: string | null
	counted_at: string
	counted_by_name: string | null
	witness_name: string | null
	line: Schema.MarCountLinesPersisted
}

export interface PrnFollowUpQueueRow {
	kind: "prn_follow_up"
	id: string
	client: OversightClient
	medication_name: string | null
	administration: Schema.MarAdministrationsPersisted
}

export interface LowSupplyQueueRow {
	kind: "low_supply"
	id: string
	client: OversightClient
	medication_name: string | null
	on_hand: number
	days_remaining: number
}

export type OversightRow = DoseQueueRow | DiscrepancyQueueRow | PrnFollowUpQueueRow | LowSupplyQueueRow

export interface OversightPageProps {
	tab: OversightTab
	counts: OversightCounts
	rows: OversightRow[]
	caseload_only: boolean
	can_view_all: boolean
	can_file_incident: boolean
	can_adjust: boolean
	witness_options: Schema.EmployeesMember[]
	step_up: StepUpState
}

export const rowsOfKind = <Kind extends OversightRow["kind"]>(rows: OversightRow[], kind: Kind) => {
	return rows.filter((row): row is Extract<OversightRow, { kind: Kind }> => row.kind === kind)
}

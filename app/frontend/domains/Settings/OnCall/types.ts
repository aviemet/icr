export type OnCallSettingKey =
	| "on_call_enabled"
	| "on_call_label"
	| "on_call_job_title_ids"
	| "on_call_rotation_starts_on"
	| "on_call_duration_days"
	| "on_call_handoff_time"
	| "on_call_phone_mode"
	| "on_call_shared_phone"
	| "on_call_auto_add_members"
	| "on_call_requirement_ids"

export type OnCallSettingValues = Pick<Schema.Setting, OnCallSettingKey>

export interface OnCallSettingsPanel {
	enabled: boolean
	current: Schema.DashboardStatsOnCall | null
	members: Schema.OnCallRotationMember[]
	eligible_employees: Schema.OnCallEligibleEmployee[]
	periods: Schema.OnCallPeriod[]
	requirements: Schema.OnCallRequirementOption[]
}

export const ON_CALL_PERIOD_SOURCE = {
	rotation: "rotation",
	override: "override",
} as const

export const ON_CALL_PHONE_MODE = {
	shared: "shared",
	employee: "employee",
} as const

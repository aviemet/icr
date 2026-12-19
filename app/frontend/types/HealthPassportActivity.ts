export const HEALTH_PASSPORT_ADL_ACTIVITIES = [
	"bathing",
	"grooming",
	"dressing",
	"toileting",
	"continence",
	"transferring",
	"mobility",
	"eating",
] as const

export const HEALTH_PASSPORT_IADL_ACTIVITIES = [
	"meal_preparation",
	"housekeeping",
	"laundry",
	"shopping",
	"transportation",
	"medication_management",
	"finances",
	"telephone",
] as const

export const HEALTH_PASSPORT_ACTIVITIES = [
	...HEALTH_PASSPORT_ADL_ACTIVITIES,
	...HEALTH_PASSPORT_IADL_ACTIVITIES,
] as const

export type HealthPassportActivity = typeof HEALTH_PASSPORT_ACTIVITIES[number]

export type { HealthPassportActivity as default }

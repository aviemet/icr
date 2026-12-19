export const HEALTH_PASSPORT_ASSISTANCE_LEVELS = [
	"independent",
	"supervision",
	"some_assistance",
	"extensive_assistance",
	"total_assistance",
] as const

export type HealthPassportAssistanceLevel = typeof HEALTH_PASSPORT_ASSISTANCE_LEVELS[number]

export type { HealthPassportAssistanceLevel as default }

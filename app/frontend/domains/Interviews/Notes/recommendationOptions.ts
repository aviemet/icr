export const RECOMMENDATION_OPTION_VALUES = [
	"strong_yes",
	"yes",
	"neutral",
	"no",
	"strong_no",
] as const

export type RecommendationOptionValue = typeof RECOMMENDATION_OPTION_VALUES[number]

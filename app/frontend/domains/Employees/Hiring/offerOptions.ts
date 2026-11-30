export const OFFER_PERIOD_VALUES = ["hourly", "salary"] as const

export const OFFER_OPEN_STATUS_VALUES = ["draft", "extended", "negotiating"] as const

export const OFFER_STATUS_VALUES = [
	...OFFER_OPEN_STATUS_VALUES,
	"accepted",
	"declined",
	"withdrawn",
] as const

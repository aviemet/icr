import { CATEGORY_EVENT_COLOR, OPEN_SHIFT_COLOR, type SpecialEventPrefix } from "@/features/CalendarSchedule"

export interface SpecialEventDefinition {
	id: SpecialEventPrefix
	prefix: SpecialEventPrefix
	color: string
	labelKey: string
	descriptionKey: string
}

export const SPECIAL_EVENTS: SpecialEventDefinition[] = [
	{
		id: "open_shift",
		prefix: "open_shift",
		color: OPEN_SHIFT_COLOR,
		labelKey: "views.settings.calendar.special_events_open_shift_label",
		descriptionKey: "views.settings.calendar.special_events_open_shift_description",
	},
	{
		id: "non_shift_event",
		prefix: "non_shift_event",
		color: CATEGORY_EVENT_COLOR,
		labelKey: "views.settings.calendar.special_events_non_shift_label",
		descriptionKey: "views.settings.calendar.special_events_non_shift_description",
	},
]

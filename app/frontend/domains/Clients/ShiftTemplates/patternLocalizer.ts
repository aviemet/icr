import dayjs from "dayjs"

import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"
import { defaultMessages, type CalendarMessages } from "@/components/Calendar/lib/messages"

const patternMessages: CalendarMessages = {
	...defaultMessages,
	views: {
		...defaultMessages.views,
		week: "Week",
		weekStrip: "Month",
	},
	formats: {
		...defaultMessages.formats,
		weekColumn: "ddd",
		weekStripTitle: "ddd",
		weekTitle: "Weekly Pattern",
	},
}

export function createPatternLocalizer() {
	const localizer = dayJsLocalizer(dayjs, { firstDayOfWeek: 1 })
	localizer.messages = patternMessages
	return localizer
}

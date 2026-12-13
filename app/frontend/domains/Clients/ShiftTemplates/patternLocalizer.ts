import dayjs from "dayjs"

import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"
import { defaultMessages, type CalendarMessages } from "@/components/Calendar/lib/messages"
import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"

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

export function createPatternLocalizer(firstDayOfWeek: FirstDayOfWeek = 0) {
	const localizer = dayJsLocalizer(dayjs, { firstDayOfWeek })
	localizer.messages = patternMessages
	return localizer
}

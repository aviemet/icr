import { describe, expect, it } from "vitest"

import { serviceTypeAdornments } from "@/features/CalendarSchedule"

describe("serviceTypeAdornments", () => {
	it("maps the bars and the border to calendar event fields", () => {
		expect(serviceTypeAdornments({ bar_left_color: "#111111", bar_right_color: "#222222", border_left_color: "#333333" }))
			.toEqual({ barLeftColor: "#111111", barRightColor: "#222222", borderLeftColor: "#333333" })
	})

	it("omits fields for unset adornments so non-shift accents stay intact", () => {
		expect(serviceTypeAdornments({ bar_right_color: "#222222" })).toEqual({ barRightColor: "#222222" })
		expect(serviceTypeAdornments({ border_left_color: undefined, bar_left_color: undefined, bar_right_color: undefined })).toEqual({})
		expect(serviceTypeAdornments(undefined)).toEqual({})
	})
})

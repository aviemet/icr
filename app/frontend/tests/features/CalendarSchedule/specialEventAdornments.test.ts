import { describe, expect, it } from "vitest"

import { specialEventAdornments, specialEventSettingKey } from "@/features/CalendarSchedule"

const settings = {
	open_shift_border_left_color: "#111111",
	open_shift_bar_left_color: "",
	open_shift_bar_right_color: "#222222",
	non_shift_event_border_left_color: "",
	non_shift_event_bar_left_color: "#333333",
	non_shift_event_bar_right_color: "",
} as Schema.Setting

describe("specialEventAdornments", () => {
	it("reads each special event from its own prefixed settings", () => {
		expect(specialEventAdornments(settings, "open_shift")).toEqual({
			borderLeftColor: "#111111",
			barRightColor: "#222222",
		})
		expect(specialEventAdornments(settings, "non_shift_event")).toEqual({ barLeftColor: "#333333" })
	})

	it("builds the setting key for a prefix and adornment", () => {
		expect(specialEventSettingKey("open_shift", "border_left")).toBe("open_shift_border_left_color")
		expect(specialEventSettingKey("non_shift_event", "bar_right")).toBe("non_shift_event_bar_right_color")
	})
})

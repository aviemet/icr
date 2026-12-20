import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { calculateDailyHours } from "@/components/Calendar/lib/calculateDailyHours"
import {
	entriesToEvents,
	patternEntryAttributes,
	serializerEntriesToDrafts,
} from "@/domains/Clients/ShiftTemplates/entryEventMapping"
import { patternShiftWindow } from "@/domains/Clients/ShiftTemplates/patternAnchor"
import { createPatternLocalizer } from "@/domains/Clients/ShiftTemplates/patternLocalizer"

const mondayStart = "2000-01-01T09:00:00.000-08:00"
const mondayEnd = "2000-01-01T15:00:00.000-08:00"

describe("entryEventMapping", () => {
	it("paints serializer timestamps onto the pattern week at the same local clock", () => {
		const drafts = serializerEntriesToDrafts([
			{
				id: "entry-1",
				day_of_week: 0,
				starts_at: mondayStart,
				ends_at: mondayEnd,
				employee_id: "emp-1",
				service_type_id: "st-1",
				shift_template_id: "template-1",
				client_ids: ["client-1"],
				clients: [],
				service_type: {
					id: "st-1",
					name: "Regular",
					slug: "regular",
					active: true,
					assignable: true,
					allows_shift_notes: false,
					billable: true,
					color: "#2F6FED",
					counts_toward_coverage: true,
					payable: true,
					position: 0,
					requires_notes: false,
					system: true,
					tracks_mileage: false,
				},
			},
		], "regular")

		const startClock = dayjs(mondayStart).format("HH:mm:ss")
		const endClock = dayjs(mondayEnd).format("HH:mm:ss")
		expect(drafts[0]?.starts_at).toBe(startClock)
		expect(drafts[0]?.ends_at).toBe(endClock)

		const [event] = entriesToEvents(drafts)
		expect(event).toBeDefined()
		expect(Number.isNaN(event.start.getTime())).toBe(false)
		expect(Number.isNaN(event.end.getTime())).toBe(false)
		expect(dayjs(event.start).format("HH:mm:ss")).toBe(startClock)
		expect(dayjs(event.end).format("HH:mm:ss")).toBe(endClock)
		expect(dayjs(event.start).day()).toBe(0)
		expect(drafts[0]?.employee_id).toBe("emp-1")
		expect(drafts[0]?.service_type?.slug).toBe("regular")
	})

	it("paints the assigned attendant onto the pattern event for schedule titles", () => {
		const employee = {
			id: "emp-1",
			first_name: "Corina",
			last_name: "Swift",
			full_name: "Corina Swift",
			name: "Corina Swift",
			color: "#2F6FED",
		}
		const client = {
			color_mappings: {},
			custom_attendant_colors: false,
		}
		const [event] = entriesToEvents([
			{
				day_of_week: 0,
				starts_at: "09:00:00",
				ends_at: "15:00:00",
				employee_id: "emp-1",
				service_type_id: "st-1",
				employee,
				service_type: {
					id: "st-1",
					name: "Regular",
					slug: "regular",
					active: true,
					assignable: true,
					allows_shift_notes: false,
					billable: true,
					color: "#15803D",
					counts_toward_coverage: true,
					payable: true,
					position: 0,
					requires_notes: false,
					system: true,
					tracks_mileage: false,
					border_left_color: "#111111",
				},
			},
		], {
			client,
			employees: [employee],
			serviceTypes: [],
		})

		expect(event.resources?.employee).toEqual(expect.objectContaining({
			id: "emp-1",
			first_name: "Corina",
			last_name: "Swift",
			full_name: "Corina Swift",
		}))
		expect(event.color).toBe("#2F6FED")
		expect(event.borderLeftColor).toBe("#111111")
		expect(event.title).toBe("Corina Swift")
	})

	it("counts split Monday shifts toward that pattern day's hour total", () => {
		const events = entriesToEvents([
			{
				day_of_week: 1,
				starts_at: "09:00:00",
				ends_at: "15:00:00",
				employee_id: "emp-1",
				service_type_id: "regular",
			},
			{
				day_of_week: 1,
				starts_at: "18:00:00",
				ends_at: "22:00:00",
				employee_id: "emp-1",
				service_type_id: "regular",
			},
			{
				day_of_week: 2,
				starts_at: "09:00:00",
				ends_at: "15:00:00",
				employee_id: "emp-1",
				service_type_id: "regular",
			},
		])
		const localizer = createPatternLocalizer()
		const totals = calculateDailyHours(events, localizer)
		const monday = events[0]?.start
		const tuesday = events[2]?.start

		expect(monday).toBeDefined()
		expect(tuesday).toBeDefined()
		expect(totals.get(localizer.startOf(monday, "day").toISOString())).toBe(600)
		expect(totals.get(localizer.startOf(tuesday, "day").toISOString())).toBe(360)
	})

	it("paints a midnight-ending shift onto the next pattern day and keeps that day's hours at 24", () => {
		const events = entriesToEvents([
			{
				day_of_week: 1,
				starts_at: "00:00:00",
				ends_at: "08:00:00",
				employee_id: "emp-1",
				service_type_id: "regular",
			},
			{
				day_of_week: 1,
				starts_at: "08:00:00",
				ends_at: "16:00:00",
				employee_id: "emp-2",
				service_type_id: "regular",
			},
			{
				day_of_week: 1,
				starts_at: "16:00:00",
				ends_at: "00:00:00",
				employee_id: "emp-3",
				service_type_id: "regular",
			},
		])
		const evening = events[2]
		const localizer = createPatternLocalizer()
		const totals = calculateDailyHours(events, localizer)

		expect(evening).toBeDefined()
		expect(dayjs(evening.start).format("ddd HH:mm")).toBe("Mon 16:00")
		expect(dayjs(evening.end).format("ddd HH:mm")).toBe("Tue 00:00")
		expect(Math.round((totals.get(localizer.startOf(evening.start, "day").toISOString()) ?? 0) / 60)).toBe(24)
	})

	it("paints HH:mm:ss drafts onto the matching pattern day", () => {
		const [event] = entriesToEvents([
			{
				day_of_week: 3,
				starts_at: "18:00:00",
				ends_at: "22:00:00",
				employee_id: "emp-1",
				service_type_id: "regular",
			},
		])

		expect(dayjs(event.start).format("ddd HH:mm")).toBe("Wed 18:00")
		expect(dayjs(event.end).format("ddd HH:mm")).toBe("Wed 22:00")
	})

	it("seeds a new shift from the clicked pattern slot", () => {
		expect(patternShiftWindow(new Date(2024, 0, 1, 9, 0, 0))).toEqual({
			day_of_week: 1,
			starts_at: "09:00:00",
			ends_at: "17:00:00",
		})
	})

	it("paints a week-boundary overnight onto the first template-week morning and counts those hours", () => {
		const events = entriesToEvents([
			{
				day_of_week: 6,
				starts_at: "22:00:00",
				ends_at: "06:00:00",
				employee_id: "emp-1",
				service_type_id: "overnight",
				client_ids: ["client-1"],
			},
		], {
			client: { color_mappings: {}, custom_attendant_colors: false },
			employees: [],
			serviceTypes: [],
			firstDayOfWeek: 0,
		})
		const localizer = createPatternLocalizer()
		const totals = calculateDailyHours(events, localizer)
		const wrap = events.find(event => String(event.id).endsWith("-wrap"))
		const start = events.find(event => !String(event.id).endsWith("-wrap"))

		expect(events).toHaveLength(2)
		expect(start).toBeDefined()
		expect(wrap).toBeDefined()
		expect(dayjs(start?.start).format("ddd HH:mm")).toBe("Sat 22:00")
		expect(dayjs(wrap?.start).format("ddd HH:mm")).toBe("Sun 00:00")
		expect(dayjs(wrap?.end).format("ddd HH:mm")).toBe("Sun 06:00")
		expect(Math.round((totals.get(localizer.startOf(wrap!.start, "day").toISOString()) ?? 0) / 60)).toBe(6)
	})

	it("saves only the persistable template entry fields", () => {
		expect(patternEntryAttributes([
			{
				id: "entry-1",
				day_of_week: 0,
				starts_at: "09:00:00",
				ends_at: "15:00:00",
				employee_id: "emp-1",
				service_type_id: "st-1",
				employee: {
					id: "emp-1",
					first_name: "Corina",
					last_name: "Swift",
					full_name: "Corina Swift",
					name: "Corina Swift",
				},
			},
		])).toEqual([
			{
				id: "entry-1",
				day_of_week: 0,
				starts_at: "09:00:00",
				ends_at: "15:00:00",
				employee_id: "emp-1",
				service_type_id: "st-1",
				client_ids: [],
			},
		])
	})
})

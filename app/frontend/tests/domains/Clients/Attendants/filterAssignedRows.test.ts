import { describe, expect, it } from "vitest"

import {
	emptyAttendantTableFilters,
	filterAssignedRows,
	sortAssignedRows,
	type AttendantTableRow,
} from "@/domains/Clients/Attendants/filterAssignedRows"

const met: AttendantTableRow = {
	id: "assignment-1",
	attendant_id: "employee-1",
	name: "Met Attendant",
	slug: "met-attendant",
	role: "attendant",
	starts_at: "2026-01-15T12:00:00.000Z",
	met_training_ids: ["training-1", "training-2"],
	met_matching_tag_ids: [],
}

const partial: AttendantTableRow = {
	id: "assignment-2",
	attendant_id: "employee-2",
	name: "Partial Attendant",
	slug: "partial-attendant",
	role: "backup",
	starts_at: "2026-03-01T12:00:00.000Z",
	met_training_ids: ["training-1"],
	met_matching_tag_ids: ["tag-1"],
}

describe("filterAssignedRows", () => {
	it("returns all rows when no filters are active", () => {
		expect(filterAssignedRows([met, partial], emptyAttendantTableFilters())).toEqual([met, partial])
	})

	it("filters by attendant name", () => {
		expect(filterAssignedRows([met, partial], {
			...emptyAttendantTableFilters(),
			name: "partial",
		})).toEqual([partial])
	})

	it("filters by starts date range", () => {
		expect(filterAssignedRows([met, partial], {
			...emptyAttendantTableFilters(),
			startsAt: { start: "2026-02-01", end: "2026-03-31" },
		})).toEqual([partial])
	})

	it("keeps only rows that meet every selected training filter", () => {
		expect(filterAssignedRows([met, partial], {
			...emptyAttendantTableFilters(),
			metOnlyTrainingIds: ["training-1", "training-2"],
		})).toEqual([met])
		expect(filterAssignedRows([met, partial], {
			...emptyAttendantTableFilters(),
			metOnlyTrainingIds: ["training-1"],
		})).toEqual([met, partial])
	})
})

describe("sortAssignedRows", () => {
	it("sorts by name", () => {
		expect(sortAssignedRows([partial, met], "name", "asc").map(row => row.name)).toEqual([
			"Met Attendant",
			"Partial Attendant",
		])
	})

	it("sorts by starts_at descending", () => {
		expect(sortAssignedRows([met, partial], "starts_at", "desc").map(row => row.id)).toEqual([
			"assignment-2",
			"assignment-1",
		])
	})

	it("sorts training columns by met state", () => {
		expect(sortAssignedRows([partial, met], "training_training-2", "asc").map(row => row.id)).toEqual([
			"assignment-2",
			"assignment-1",
		])
	})

	it("sorts matching tag columns by met state", () => {
		expect(sortAssignedRows([partial, met], "tag_tag-1", "asc").map(row => row.id)).toEqual([
			"assignment-1",
			"assignment-2",
		])
	})
})

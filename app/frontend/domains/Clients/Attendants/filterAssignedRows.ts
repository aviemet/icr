import {
	emptyDateRangeFilterValue,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"

export interface AttendantTableRow {
	id: string
	attendant_id: string
	name: string
	slug: string
	role: "attendant" | "backup"
	starts_at?: string | Date | null
	met_training_ids: string[]
	met_matching_tag_ids: string[]
	color?: string
}

export interface AttendantTableFilters {
	name: string
	startsAt: DateRangeFilterValue
	metOnlyTrainingIds: string[]
}

export function emptyAttendantTableFilters(): AttendantTableFilters {
	return {
		name: "",
		startsAt: { ...emptyDateRangeFilterValue },
		metOnlyTrainingIds: [],
	}
}

function toTime(value: string | Date | null | undefined) {
	if(value === null || value === undefined || value === "") return null
	const date = value instanceof Date ? value : new Date(value)
	const time = date.getTime()
	return Number.isNaN(time) ? null : time
}

function rangeBounds(range: DateRangeFilterValue) {
	if(range.start === "" || range.end === "") return null

	const start = toTime(range.start)
	const end = toTime(range.end)
	if(start === null || end === null) return null

	const endOfDay = end + (24 * 60 * 60 * 1000) - 1
	return { start, end: endOfDay }
}

export function filterAssignedRows(
	rows: AttendantTableRow[],
	filters: AttendantTableFilters,
) {
	const nameQuery = filters.name.trim().toLowerCase()
	const startsRange = rangeBounds(filters.startsAt)

	return rows.filter(row => {
		if(nameQuery !== "" && !row.name.toLowerCase().includes(nameQuery)) {
			return false
		}

		if(startsRange !== null) {
			const startsAt = toTime(row.starts_at)
			if(startsAt === null || startsAt < startsRange.start || startsAt > startsRange.end) {
				return false
			}
		}

		if(filters.metOnlyTrainingIds.length > 0) {
			const meetsTrainings = filters.metOnlyTrainingIds.every(trainingId => (
				row.met_training_ids.includes(trainingId)
			))
			if(!meetsTrainings) return false
		}

		return true
	})
}

export function sortAssignedRows(
	rows: AttendantTableRow[],
	sort: string | null | undefined,
	direction: "asc" | "desc" | null | undefined,
) {
	if(!sort || (direction !== "asc" && direction !== "desc")) return rows

	const sorted = [...rows].sort((left, right) => {
		if(sort === "name" || sort === "role") {
			const leftValue = sort === "name" ? left.name : left.role
			const rightValue = sort === "name" ? right.name : right.role
			return leftValue.localeCompare(rightValue)
		}

		if(sort === "starts_at") {
			const leftTime = toTime(left.starts_at) ?? Number.NEGATIVE_INFINITY
			const rightTime = toTime(right.starts_at) ?? Number.NEGATIVE_INFINITY
			return leftTime - rightTime
		}

		if(sort.startsWith("training_")) {
			const trainingId = sort.slice("training_".length)
			const leftMet = left.met_training_ids.includes(trainingId) ? 1 : 0
			const rightMet = right.met_training_ids.includes(trainingId) ? 1 : 0
			return leftMet - rightMet
		}

		if(sort.startsWith("tag_")) {
			const tagId = sort.slice("tag_".length)
			const leftMet = left.met_matching_tag_ids.includes(tagId) ? 1 : 0
			const rightMet = right.met_matching_tag_ids.includes(tagId) ? 1 : 0
			return leftMet - rightMet
		}

		return 0
	})

	return direction === "desc" ? sorted.reverse() : sorted
}

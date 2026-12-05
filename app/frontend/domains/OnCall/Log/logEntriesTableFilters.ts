import {
	emptyDateRangeFilterValue,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"
import {
	type ServerTableFilterField,
	type ServerTableFilterValues,
} from "@/components/Table/serverTableFilters"

export const logEntriesServerFilterFields: ServerTableFilterField[] = [
	{ param: "caller_name", kind: "text" },
	{ param: "occurred_at", kind: "date_range" },
	{ param: "created_at", kind: "date_range" },
]

export const logEntriesServerFilterOnly = [
	"caller_name",
	"occurred_at",
	"created_at",
	"adv",
]

export type LogEntriesColumnFilters = {
	callerName: string
	occurredAt: DateRangeFilterValue
	createdAt: DateRangeFilterValue
}

function isDateRangeValue(value: string | string[] | DateRangeFilterValue | undefined): value is DateRangeFilterValue {
	return typeof value === "object" && value !== null && !Array.isArray(value) && "start" in value && "end" in value
}

function textFilterValue(value: string | string[] | DateRangeFilterValue | undefined) {
	return typeof value === "string" ? value : ""
}

export function logEntriesFiltersFromServerValues(values: ServerTableFilterValues): LogEntriesColumnFilters {
	return {
		callerName: textFilterValue(values.caller_name),
		occurredAt: isDateRangeValue(values.occurred_at)
			? values.occurred_at
			: { ...emptyDateRangeFilterValue },
		createdAt: isDateRangeValue(values.created_at)
			? values.created_at
			: { ...emptyDateRangeFilterValue },
	}
}

import { type BaseCalendarEvent } from "@/components/Calendar"

export interface EventPopoverDetails {
	typeName: string
	mileage: string
	notes: string
}

function stringField(source: unknown, key: string): string {
	if(typeof source !== "object" || source === null || !(key in source)) return ""
	const value = Reflect.get(source, key)
	return typeof value === "string" ? value.trim() : ""
}

function mileageLabel(shift: unknown): string {
	if(typeof shift !== "object" || shift === null || !("mileage" in shift)) return ""
	const raw = shift.mileage
	if(typeof raw !== "string" && typeof raw !== "number") return ""
	const miles = Number(raw)
	return Number.isFinite(miles) && miles > 0 ? String(miles) : ""
}

export function eventPopoverDetails(resources: BaseCalendarEvent["resources"]): EventPopoverDetails {
	const shift = resources?.shift
	const category = resources?.category
	return {
		typeName: stringField(shift, "service_type_name") || stringField(category, "name"),
		mileage: mileageLabel(shift),
		notes: stringField(resources?.event_notes, "text"),
	}
}

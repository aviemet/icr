import { type BaseCalendarEvent } from "@/components/Calendar"
import { ensureDate } from "@/lib/dates"

import { isCoverageEvent } from "./coverage"
import { recurrenceResources } from "./recurrenceResources"
import { serviceTypeAdornments } from "./serviceTypeAdornments"
import { type useSpecialEventAdornments } from "./specialEventAdornments"

export interface ScheduleEventSource {
	id: string
	all_day: boolean
	starts_at: Date
	ends_at: Date
	occurrence_starts_at: Date
	master_id: string
	is_recurring: boolean
	recurring_patterns: Schema.CalendarRecurringPattern[]
	category?: Schema.Category
	notes?: string
	shift?: {
		id?: string
		employee_id?: string
		service_type: Schema.ServiceType
		service_type_id: string
		mileage?: string | number
		shift_note_status?: string
		shift_notes_allowed?: boolean
	}
}

export type ScheduleEventResourceFields = {
	recurrence: ReturnType<typeof recurrenceResources>
	shift: {
		id: string
		employee_id: string
		service_type_id: string
		service_type_name: string
		mileage?: string | number | null
		shift_note_status: string
		shift_notes_allowed: boolean
	}
	category: { slug: string, name: string }
	event_notes: { text: string }
}

export function scheduleEventBase(
	event: ScheduleEventSource,
	nonShiftAdornments: ReturnType<typeof useSpecialEventAdornments>["nonShift"],
) {
	return {
		id: event.id,
		start: ensureDate(event.starts_at),
		end: ensureDate(event.ends_at),
		allDay: event.all_day,
		countsTowardDailyTotal: isCoverageEvent(event),
		...(event.shift ? {} : nonShiftAdornments),
		...serviceTypeAdornments(event.shift?.service_type),
	} satisfies Partial<BaseCalendarEvent>
}

export function scheduleEventResourceFields(event: ScheduleEventSource): ScheduleEventResourceFields {
	return {
		recurrence: recurrenceResources(event),
		shift: {
			id: event.shift?.id ?? "",
			employee_id: event.shift?.employee_id ?? "",
			service_type_id: event.shift?.service_type?.slug ?? event.shift?.service_type_id ?? "",
			service_type_name: event.shift?.service_type?.name ?? "",
			mileage: event.shift?.mileage ?? null,
			shift_note_status: event.shift?.shift_note_status ?? "missing",
			shift_notes_allowed: event.shift?.shift_notes_allowed ?? false,
		},
		category: { slug: event.category?.slug ?? "", name: event.category?.name ?? "" },
		event_notes: { text: event.notes ?? "" },
	}
}

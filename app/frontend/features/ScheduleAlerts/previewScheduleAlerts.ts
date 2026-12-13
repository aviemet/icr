import axios from "axios"

import { Routes, assertStatus, HTTP_STATUS } from "@/lib"
import { type CalendarEventData } from "@/queries/calendarEvents"

export type ScheduleGapAlert = {
	kind: "gap"
	gap_minutes: number
	neighbor_starts_at: string
	neighbor_ends_at: string
	neighbor_client_names: string[]
	position: "previous" | "next"
	employee_id?: string
	employee_name?: string
}

export type OvertimeRule =
	| "daily"
	| "daily_double_time"
	| "weekly"
	| "seventh_day"
	| "seventh_day_double_time"

export type OvertimeTrigger = {
	rule: OvertimeRule
	date: string
	threshold: number | null
	hours_before: number
	hours_after: number
	overtime_hours: number
	double_time_hours: number
}

export type OvertimeExplanation = {
	policy: "standard" | "personal_attendant"
	pay_period_starts_on: string
	pay_period_ends_on: string
	period_hours_before: number
	period_hours_after: number
	counted_hours_before: number
	counted_hours_after: number
	triggers: OvertimeTrigger[]
}

export type ScheduleOvertimeAlert = {
	kind: "overtime"
	overtime_hours: number
	double_time_hours: number
	baseline_overtime_hours: number
	baseline_double_time_hours: number
	explanation: OvertimeExplanation
	employee_id?: string
	employee_name?: string
}

export type ScheduleAlert = ScheduleGapAlert | ScheduleOvertimeAlert

export type ScheduleAlertsPreview = {
	alerts: ScheduleAlert[]
	requires_explanation: boolean
}

type PreviewOptions = {
	excludeEventId?: string
	excludeShiftId?: string
}

export async function previewScheduleAlerts(
	payload: CalendarEventData,
	options: PreviewOptions = {},
): Promise<ScheduleAlertsPreview> {
	const response = await axios.post(Routes.apiScheduleAlerts(), {
		...payload,
		exclude_event_id: options.excludeEventId,
		exclude_shift_id: options.excludeShiftId,
	})
	assertStatus(response, HTTP_STATUS.OK)
	return response.data as ScheduleAlertsPreview
}

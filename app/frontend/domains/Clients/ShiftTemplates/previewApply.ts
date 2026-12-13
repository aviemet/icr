import axios from "axios"

import { type ScheduleAlertsPreview } from "@/features/ScheduleAlerts"
import { Routes, assertStatus, HTTP_STATUS } from "@/lib"

export async function previewShiftTemplateApply(
	clientSlug: string,
	templateId: string,
	weekStarts: string[],
	householdSlug?: string,
): Promise<ScheduleAlertsPreview> {
	const url = householdSlug
		? Routes.previewHouseholdShiftTemplate(householdSlug, templateId)
		: Routes.previewClientShiftTemplate(clientSlug, templateId)
	const response = await axios.post(url, {
		week_starts: weekStarts,
	})
	assertStatus(response, HTTP_STATUS.OK)
	return response.data as ScheduleAlertsPreview
}

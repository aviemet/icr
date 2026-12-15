import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { useFormField } from "@/components/Form"

function inclusiveDayCount(startsAt: unknown, endsAt: unknown): number | null {
	if(typeof startsAt !== "string" || startsAt === "") return null
	if(typeof endsAt !== "string" || endsAt === "") return null

	const start = dayjs(startsAt)
	const end = dayjs(endsAt)
	if(!start.isValid() || !end.isValid()) return null
	if(!end.isAfter(start)) return null

	return end.startOf("day").diff(start.startOf("day"), "day") + 1
}

export function RequestHoursSummary() {
	const { t } = useTranslation()
	const [startsAt] = useFormField("time_off_request.starts_at")
	const [endsAt] = useFormField("time_off_request.ends_at")
	const [hoursPerDay] = useFormField("time_off_request.hours_per_day")

	const dayCount = inclusiveDayCount(startsAt, endsAt)
	const perDay = typeof hoursPerDay === "number" ? hoursPerDay : Number(hoursPerDay)
	const totalHours = dayCount !== null && Number.isFinite(perDay) && perDay > 0
		? dayCount * perDay
		: null

	if(dayCount === null || totalHours === null) {
		return (
			<Text size="sm" c="dimmed">
				{ t("views.time_off.index.hours_summary_hint") }
			</Text>
		)
	}

	return (
		<Text size="sm">
			{ t("views.time_off.index.hours_summary", {
				days: dayCount,
				hours_per_day: perDay,
				total: totalHours,
			}) }
		</Text>
	)
}

import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Grid, Text } from "@/components"
import { useFormField } from "@/components/Form/formFieldUtils"
import { formatter } from "@/lib"

function parseDateTime(value: unknown): dayjs.Dayjs | null {
	if(value === null || value === undefined || value === "") return null
	if(typeof value !== "string" && !(value instanceof Date)) return null

	const d = dayjs(value)
	return d.isValid() ? d : null
}

export function EventTotalHours() {
	const { t } = useTranslation()
	const [startsAtVal] = useFormField("calendar_event.starts_at")
	const [endsAtVal] = useFormField("calendar_event.ends_at")
	const startsAt = parseDateTime(startsAtVal)
	const endsAt = parseDateTime(endsAtVal)

	let label = "-"
	if(startsAt && endsAt) {
		const hours = endsAt.diff(startsAt, "hour", true)
		if(hours < 0) {
			label = t("views.clients.schedule.event_form.duration_end_after_start")
		} else if(hours % 1 === 0) {
			label = t("views.clients.schedule.event_form.duration_hours", { hours })
		} else {
			label = t("views.clients.schedule.event_form.duration_hours", {
				hours: formatter.number.decimal(hours, 1),
			})
		}
	}

	return (
		<Grid.Col>
			<Text size="sm" c="dimmed" ta="right">
				{ t("views.clients.schedule.event_form.duration") }: { label }
			</Text>
		</Grid.Col>
	)
}

import { Stack, Text, Title } from "@/components"
import { type CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { formatter } from "@/lib"
import { ensureDate } from "@/lib/dates"

import { ON_CALL_PERIOD_SOURCE } from "./settingsPanel"

interface ShiftInfoContentProps {
	localizer: CalendarLocalizer
	period: Schema.OnCallPeriod
	assignedLabel: string
}

export function ShiftInfoContent({ period, assignedLabel }: ShiftInfoContentProps) {
	const startsAt = ensureDate(period.starts_at)
	const endsAt = ensureDate(period.ends_at)
	const isAssigned = period.source === ON_CALL_PERIOD_SOURCE.override
	const title = isAssigned ? `${period.employee_name} (${assignedLabel})` : period.employee_name

	return (
		<Stack gap="xs">
			<Title order={ 4 }>{ title }</Title>
			<Text size="sm">
				{ `${formatter.datetime.dateWithWeekday(startsAt)} ${formatter.datetime.timeLong(startsAt)} - ${formatter.datetime.dateWithWeekday(endsAt)} ${formatter.datetime.timeLong(endsAt)}` }
			</Text>
		</Stack>
	)
}

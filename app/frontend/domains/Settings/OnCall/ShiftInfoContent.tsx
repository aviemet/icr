import { Stack, Text, Title } from "@/components"
import { type CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { ensureDate } from "@/lib/dates"

import { ON_CALL_PERIOD_SOURCE } from "./settingsPanel"

interface ShiftInfoContentProps {
	localizer: CalendarLocalizer
	period: Schema.OnCallPeriod
	assignedLabel: string
}

export function ShiftInfoContent({ localizer, period, assignedLabel }: ShiftInfoContentProps) {
	const startsAt = ensureDate(period.starts_at)
	const endsAt = ensureDate(period.ends_at)
	const isAssigned = period.source === ON_CALL_PERIOD_SOURCE.override
	const title = isAssigned ? `${period.employee_name} (${assignedLabel})` : period.employee_name

	return (
		<Stack gap="xs">
			<Title order={ 4 }>{ title }</Title>
			<Text size="sm">
				{ `${localizer.format(startsAt, "ddd M/D h:mm a")} - ${localizer.format(endsAt, "ddd M/D h:mm a")}` }
			</Text>
		</Stack>
	)
}

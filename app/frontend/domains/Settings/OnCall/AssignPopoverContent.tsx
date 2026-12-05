import { Stack, Text, Title } from "@/components"

import { AssignShiftForm } from "./AssignShiftForm"
import { type OnCallSettingsPanel } from "./settingsPanel"

interface AssignPopoverContentProps {
	title: string
	hint?: string
	startsAt: Date
	endsAt: Date
	eligibleEmployees: OnCallSettingsPanel["eligible_employees"]
}

export function AssignPopoverContent({ title, hint, startsAt, endsAt, eligibleEmployees }: AssignPopoverContentProps) {
	return (
		<Stack gap="sm">
			<Title order={ 4 }>{ title }</Title>
			{ hint && <Text size="sm" c="dimmed">{ hint }</Text> }
			<AssignShiftForm startsAt={ startsAt } endsAt={ endsAt } eligibleEmployees={ eligibleEmployees } />
		</Stack>
	)
}

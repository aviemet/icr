import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Group, Stack, Text, Title } from "@/components"
import { type CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { SegmentedControl } from "@/components/Inputs"
import { formatter } from "@/lib"
import { ensureDate } from "@/lib/dates"

import { AdjustShiftTimesForm } from "./AdjustShiftTimesForm"
import { AssignShiftForm } from "./AssignShiftForm"
import { RestoreRotationButton } from "./RestoreRotationButton"
import { ON_CALL_PERIOD_SOURCE, type OnCallSettingsPanel } from "./settingsPanel"

interface ShiftPopoverContentProps {
	localizer: Pick<CalendarLocalizer, "format">
	period: Schema.OnCallPeriod
	eligibleEmployees: OnCallSettingsPanel["eligible_employees"]
}

const SHIFT_ACTION = {
	changeTimes: "change_times",
	assignSomeone: "assign_someone",
} as const

type ShiftAction = typeof SHIFT_ACTION[keyof typeof SHIFT_ACTION]

function isShiftAction(value: string): value is ShiftAction {
	return value === SHIFT_ACTION.changeTimes || value === SHIFT_ACTION.assignSomeone
}

export function ShiftPopoverContent({ period, eligibleEmployees }: ShiftPopoverContentProps) {
	const { t } = useTranslation()
	const [action, setAction] = useState<ShiftAction>(SHIFT_ACTION.changeTimes)
	const startsAt = ensureDate(period.starts_at)
	const endsAt = ensureDate(period.ends_at)
	const isAssigned = period.source === ON_CALL_PERIOD_SOURCE.override

	return (
		<Stack gap="sm">
			<Group gap="xs" align="center">
				<Title order={ 4 }>{ period.employee_name }</Title>
				{ isAssigned && (
					<Badge variant="light" size="sm">{ t("views.on_call.settings.schedule.assigned_label") }</Badge>
				) }
			</Group>
			<Text size="sm">
				{ `${formatter.datetime.dateWithWeekday(startsAt)} ${formatter.datetime.timeLong(startsAt)} - ${formatter.datetime.dateWithWeekday(endsAt)} ${formatter.datetime.timeLong(endsAt)}` }
			</Text>
			<SegmentedControl
				fullWidth
				name="shift_action"
				value={ action }
				onChange={ nextValue => isShiftAction(nextValue) && setAction(nextValue) }
				options={ [
					{ value: SHIFT_ACTION.changeTimes, label: t("views.on_call.settings.schedule.change_times") },
					{ value: SHIFT_ACTION.assignSomeone, label: t("views.on_call.settings.schedule.assign_someone") },
				] }
			/>
			{ action === SHIFT_ACTION.changeTimes && <AdjustShiftTimesForm period={ period } /> }
			{ action === SHIFT_ACTION.assignSomeone && (
				<AssignShiftForm
					startsAt={ period.starts_at }
					endsAt={ period.ends_at }
					eligibleEmployees={ eligibleEmployees.filter(employee => employee.id !== period.employee_id) }
				/>
			) }
			{ isAssigned && <RestoreRotationButton periodId={ period.id } /> }
		</Stack>
	)
}

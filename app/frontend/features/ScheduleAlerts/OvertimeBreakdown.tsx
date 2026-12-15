import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { formatter } from "@/lib"

import { type OvertimeExplanation } from "./previewScheduleAlerts"

interface OvertimeBreakdownProps {
	explanation: OvertimeExplanation
}

const KEY = "views.schedule_alerts.overtime"

export function OvertimeBreakdown({ explanation }: OvertimeBreakdownProps) {
	const { t } = useTranslation()

	const countedDiffers = explanation.counted_hours_before !== explanation.period_hours_before ||
		explanation.counted_hours_after !== explanation.period_hours_after

	return (
		<Stack gap={ 2 }>
			<Text size="sm" c="dimmed">{ t(`${KEY}.policy.${explanation.policy}`) }</Text>
			<Text size="sm" c="dimmed">
				{ t(`${KEY}.period_summary`, {
					start: formatter.datetime.range(explanation.pay_period_starts_on, explanation.pay_period_ends_on).split(" - ")[0],
					end: formatter.datetime.range(explanation.pay_period_starts_on, explanation.pay_period_ends_on).split(" - ")[1],
					before: explanation.period_hours_before,
					after: explanation.period_hours_after,
				}) }
			</Text>
			{ countedDiffers && (
				<Text size="sm" c="dimmed">
					{ t(`${KEY}.counted_summary`, {
						before: explanation.counted_hours_before,
						after: explanation.counted_hours_after,
					}) }
				</Text>
			) }
			{ explanation.triggers.map(trigger => (
				<Text key={ `${trigger.rule}-${trigger.date}` } size="sm" c="dimmed">
					{ t(`${KEY}.rules.${trigger.rule}`, {
						date: formatter.datetime.dateWithWeekday(trigger.date),
						before: trigger.hours_before,
						after: trigger.hours_after,
						threshold: trigger.threshold ?? "",
						overtime: trigger.overtime_hours,
						doubleTime: trigger.double_time_hours,
					}) }
				</Text>
			)) }
		</Stack>
	)
}

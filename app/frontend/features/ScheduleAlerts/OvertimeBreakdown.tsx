import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"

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
					start: dayjs(explanation.pay_period_starts_on).format("MMM D"),
					end: dayjs(explanation.pay_period_ends_on).format("MMM D"),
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
						date: dayjs(trigger.date).format("ddd, MMM D"),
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

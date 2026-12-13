import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { Textarea } from "@/components/Inputs"
import { OvertimeBreakdown, type ScheduleAlert } from "@/features/ScheduleAlerts"

type ApplyTemplateAlertsProps = {
	alerts: ScheduleAlert[]
	requiresExplanation: boolean
	explanation: string
	onExplanationChange: (value: string) => void
	loading: boolean
	unavailable: boolean
}

export function ApplyTemplateAlerts({
	alerts,
	requiresExplanation,
	explanation,
	onExplanationChange,
	loading,
	unavailable,
}: ApplyTemplateAlertsProps) {
	const { t } = useTranslation()
	const overtimeAlerts = alerts.filter(alert => alert.kind === "overtime")
	const gapAlerts = alerts.filter(alert => alert.kind === "gap")

	if(loading) {
		return (
			<Text size="sm" c="dimmed">{ t("views.schedule_alerts.template_preview_loading") }</Text>
		)
	}

	if(unavailable) {
		return (
			<Text size="sm" c="red">{ t("views.schedule_alerts.template_preview_unavailable") }</Text>
		)
	}

	if(alerts.length === 0 && !requiresExplanation) return null

	return (
		<Stack gap="sm">
			{ overtimeAlerts.length > 0 && (
				<Stack gap="xs">
					<Text fw={ 600 }>{ t("views.schedule_alerts.template_overtime_heading") }</Text>
					{ overtimeAlerts.map((alert, index) => (
						<Stack key={ `overtime-${alert.employee_id ?? index}` } gap={ 4 }>
							<Text size="sm">
								{ t("views.schedule_alerts.template_employee_overtime", {
									name: alert.employee_name ?? "",
									overtime: alert.overtime_hours,
									doubleTime: alert.double_time_hours,
								}) }
							</Text>
							<OvertimeBreakdown explanation={ alert.explanation } />
						</Stack>
					)) }
				</Stack>
			) }

			{ gapAlerts.length > 0 && (
				<Stack gap="xs">
					<Text fw={ 600 }>{ t("views.schedule_alerts.template_gap_heading") }</Text>
					{ gapAlerts.map((alert, index) => (
						<Text key={ `gap-${alert.employee_id ?? index}-${alert.position}` } size="sm">
							{ t("views.schedule_alerts.template_employee_gap", {
								name: alert.employee_name ?? "",
								minutes: alert.gap_minutes,
								clients: alert.neighbor_client_names.join(", ") ||
									t("views.schedule_alerts.unknown_clients"),
								position: t(`views.schedule_alerts.position.${alert.position}`),
							}) }
						</Text>
					)) }
				</Stack>
			) }

			{ requiresExplanation && (
				<Textarea
					id="template-scheduling-explanation"
					label={ t("views.schedule_alerts.template_explanation_label") }
					description={ t("views.schedule_alerts.template_explanation_description") }
					value={ explanation }
					onChange={ event => onExplanationChange(event.currentTarget.value) }
					minRows={ 2 }
					required
				/>
			) }
		</Stack>
	)
}

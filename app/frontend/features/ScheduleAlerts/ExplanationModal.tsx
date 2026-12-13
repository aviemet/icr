import { Modal as MantineModal } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { calendarPopoverKeepOpenProps } from "@/components/Calendar/components/CalendarPopover/useCalendarPopover"
import { Textarea } from "@/components/Inputs"

import { OvertimeBreakdown } from "./OvertimeBreakdown"
import { type ScheduleAlert } from "./previewScheduleAlerts"

interface ExplanationModalProps {
	opened: boolean
	alerts: ScheduleAlert[]
	onConfirm: (explanation: string) => void
	onCancel: () => void
}

export function ExplanationModal({
	opened,
	alerts,
	onConfirm,
	onCancel,
}: ExplanationModalProps) {
	const { t } = useTranslation()
	const [explanation, setExplanation] = useState("")
	const requiresExplanation = alerts.some(alert => alert.kind === "overtime")

	const handleConfirm = () => {
		if(!requiresExplanation) {
			onConfirm("")
			setExplanation("")
			return
		}

		const trimmed = explanation.trim()
		if(!trimmed) return
		onConfirm(trimmed)
		setExplanation("")
	}

	const handleCancel = () => {
		setExplanation("")
		onCancel()
	}

	return (
		<MantineModal
			opened={ opened }
			onClose={ handleCancel }
			title={ t("views.schedule_alerts.modal_title") }
			centered
			zIndex={ 500 }
			closeOnClickOutside={ false }
			closeOnEscape={ false }
			{ ...calendarPopoverKeepOpenProps }
		>
			<Stack gap="md">
				<Text size="sm">
					{ requiresExplanation
						? t("views.schedule_alerts.modal_description")
						: t("views.schedule_alerts.modal_description_gap") }
				</Text>
				<Stack gap="xs">
					{ alerts.map((alert, index) => (
						<Stack key={ `${alert.kind}-${index}` } gap={ 4 }>
							<Text size="sm">
								{ alert.kind === "gap"
									? t("views.schedule_alerts.gap_summary", {
										minutes: alert.gap_minutes,
										clients: alert.neighbor_client_names.join(", ") ||
											t("views.schedule_alerts.unknown_clients"),
										position: t(`views.schedule_alerts.position.${alert.position}`),
									})
									: t("views.schedule_alerts.overtime_summary", {
										overtime: alert.overtime_hours,
										doubleTime: alert.double_time_hours,
									}) }
							</Text>
							{ alert.kind === "overtime" && <OvertimeBreakdown explanation={ alert.explanation } /> }
						</Stack>
					)) }
				</Stack>
				{ requiresExplanation && (
					<Textarea
						id="schedule-alert-explanation"
						label={ t("views.schedule_alerts.explanation_label") }
						value={ explanation }
						onChange={ event => setExplanation(event.currentTarget.value) }
						minRows={ 3 }
						required
					/>
				) }
				<Group justify="flex-end">
					<Button variant="default" onClick={ handleCancel }>
						{ t("views.schedule_alerts.cancel") }
					</Button>
					<Button
						onClick={ handleConfirm }
						disabled={ requiresExplanation && explanation.trim().length === 0 }
					>
						{ requiresExplanation
							? t("views.schedule_alerts.confirm")
							: t("views.schedule_alerts.confirm_without_explanation") }
					</Button>
				</Group>
			</Stack>
		</MantineModal>
	)
}

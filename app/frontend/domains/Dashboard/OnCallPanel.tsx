import { useTranslation } from "react-i18next"

import { Anchor, Box, Group, Stack } from "@/components"
import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import {
	BoardActionGrid,
	BoardActionTile,
	MetricLine,
	MetricTile,
	MetricValue,
} from "@/features"
import { Routes } from "@/lib"

interface OnCallPanelProps {
	onCall: Schema.DashboardStatsOnCall
}

export function OnCallPanel({ onCall }: OnCallPanelProps) {
	const { t } = useTranslation()
	const dialablePhone = onCall.phone?.split(" x")[0]

	return (
		<MetricTile
			title={ onCall.label }
			tone={ dialablePhone ? "default" : "alert" }
		>
			<Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
				<Stack gap="xs" maw={ 320 }>
					<MetricValue
						label={ t("views.on_call.dashboard.on_duty") }
						href={ Routes.employee(onCall.employee_slug) }
					>
						{ onCall.employee_name }
					</MetricValue>
					<MetricLine
						label={ t("views.on_call.dashboard.phone") }
						value={ dialablePhone
							? <Anchor href={ `tel:${dialablePhone}` }>{ onCall.phone }</Anchor>
							: t("views.on_call.dashboard.no_phone") }
					/>
					<SettingsLink />
				</Stack>
				<Box miw={ 220 }>
					<BoardActionGrid>
						<BoardActionTile
							href={ Routes.onCallSchedule() }
							title={ t("views.on_call.schedule.open") }
							hint={ t("views.on_call.schedule.open_hint") }
						/>
						<BoardActionTile
							href={ Routes.onCallLogEntries() }
							title={ t("views.on_call.dashboard.open_log") }
							hint={ t("views.on_call.dashboard.open_log_hint") }
						/>
					</BoardActionGrid>
				</Box>
			</Group>
		</MetricTile>
	)
}

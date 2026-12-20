import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { OnCallCurrentTile } from "@/domains/OnCall/OnCallCurrentTile"
import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import {
	BoardActionTile,
	MetricTile,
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
			action={ <SettingsLink /> }
		>
			<Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
				<OnCallCurrentTile current={ onCall } showSpan={ false } compact />
				<Group gap="xs" wrap="wrap">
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
				</Group>
			</Group>
		</MetricTile>
	)
}

import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { OnCallCurrentTile } from "@/domains/OnCall/OnCallCurrentTile"
import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import {
	BoardActionTile,
	MetricTile,
} from "@/features"
import { Routes } from "@/lib"
import { useLocation } from "@/lib/hooks"

interface OnCallBannerProps {
	current: Schema.DashboardStatsOnCall | null
	label: string
}

export function OnCallBanner({ current, label }: OnCallBannerProps) {
	const { t } = useTranslation()
	const { pathname } = useLocation()
	const dialablePhone = current?.phone?.split(" x")[0]
	const onLogPage = pathname === Routes.onCallLogEntries()

	return (
		<MetricTile
			title={ label }
			tone={ dialablePhone ? "default" : "alert" }
			action={ <SettingsLink /> }
		>
			<Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
				<OnCallCurrentTile current={ current } showSpan={ false } compact />
				<Group gap="xs" wrap="wrap">
					<BoardActionTile
						href={ Routes.onCallSchedule() }
						title={ t("views.on_call.schedule.open") }
						hint={ t("views.on_call.schedule.open_hint") }
					/>
					{ !onLogPage && (
						<BoardActionTile
							href={ Routes.onCallLogEntries() }
							title={ t("views.on_call.dashboard.open_log") }
							hint={ t("views.on_call.dashboard.open_log_hint") }
						/>
					) }
				</Group>
			</Group>
		</MetricTile>
	)
}

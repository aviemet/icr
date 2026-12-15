import { useTranslation } from "react-i18next"

import { Badge, Box, Group, Stack } from "@/components"
import { OnCallCurrentTile } from "@/domains/OnCall/OnCallCurrentTile"
import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import {
	BoardActionTile,
	MetricLine,
	MetricTile,
} from "@/features"
import { Routes } from "@/lib"

interface LogCurrentPanelProps {
	current: Schema.DashboardStatsOnCall | null
	label: string
}

export function LogCurrentPanel({ current, label }: LogCurrentPanelProps) {
	const { t } = useTranslation()
	const dialablePhone = current?.phone?.split(" x")[0]

	return (
		<MetricTile
			title={ label }
			tone={ current && !dialablePhone ? "alert" : "default" }
		>
			<Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
				<Stack gap="xs" maw={ 320 }>
					<OnCallCurrentTile current={ current } />
					{ current?.overridden && (
						<MetricLine
							label={ t("views.on_call.dashboard.override") }
							value={ <Badge variant="light">{ t("views.on_call.dashboard.override_badge") }</Badge> }
						/>
					) }
				</Stack>
				<Stack gap="xs" align="flex-end">
					<Box miw={ 220 }>
						<BoardActionTile
							href={ Routes.onCallSchedule() }
							title={ t("views.on_call.schedule.open") }
							hint={ t("views.on_call.schedule.open_hint") }
						/>
					</Box>
					<SettingsLink />
				</Stack>
			</Group>
		</MetricTile>
	)
}

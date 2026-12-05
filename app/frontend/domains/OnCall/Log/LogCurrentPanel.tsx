import { useTranslation } from "react-i18next"

import { Anchor, Badge, Box, Group, Stack, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import {
	BoardActionTile,
	MetricLine,
	MetricTile,
	MetricValue,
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
				{ current
					? (
						<Stack gap="xs" maw={ 320 }>
							<MetricValue
								label={ t("views.on_call.dashboard.on_duty") }
								href={ Routes.employee(current.employee_slug) }
							>
								{ current.employee_name }
							</MetricValue>
							<MetricLine
								label={ t("views.on_call.dashboard.phone") }
								value={ dialablePhone
									? <Anchor href={ `tel:${dialablePhone}` }>{ current.phone }</Anchor>
									: t("views.on_call.dashboard.no_phone") }
							/>
							<MetricLine
								label={ t("views.on_call.schedule.shift") }
								value={ (
									<Text span size="sm">
										<DateTimeFormatter format="dateTimeShort">{ current.starts_at }</DateTimeFormatter>
										{ " - " }
										<DateTimeFormatter format="dateTimeShort">{ current.ends_at }</DateTimeFormatter>
									</Text>
								) }
							/>
							{ current.overridden && (
								<MetricLine
									label={ t("views.on_call.dashboard.override") }
									value={ <Badge variant="light">{ t("views.on_call.dashboard.override_badge") }</Badge> }
								/>
							) }
						</Stack>
					)
					: (
						<Text size="sm" c="dimmed">{ t("views.on_call.settings.current.none") }</Text>
					) }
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

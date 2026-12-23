import { useTranslation } from "react-i18next"

import { PhoneIcon } from "@/components/Icons"
import {
	BoardActionGrid,
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricTile,
} from "@/features"
import { Routes } from "@/lib"

interface OnCallPanelProps {
	onCall: Schema.OperationsOverviewOnCall
}

export function OnCallPanel({ onCall }: OnCallPanelProps) {
	const { t } = useTranslation()
	const recentHref = Routes.onCallLogEntries({
		adv: true,
		occurred_at: { start: onCall.window_start, end: onCall.window_end, type: "range" },
	})

	return (
		<MetricTile
			title={ t("views.operations.overview.on_call.title") }
			icon={ <PhoneIcon size={ 16 } /> }
		>
			<MetricLine
				label={ t("views.operations.overview.on_call.recent") }
				value={ <CountChip value={ onCall.recent_count } /> }
				href={ recentHref }
			/>
			<MetricLine
				label={ t("views.operations.overview.on_call.escalated") }
				value={ <CountChip value={ onCall.escalated_count } /> }
			/>
			<BoardActionGrid>
				<BoardActionTile
					href={ Routes.onCallLogEntries() }
					title={ t("views.operations.overview.on_call.view_all") }
					hint={ t("views.operations.overview.on_call.view_all_hint") }
				/>
			</BoardActionGrid>
		</MetricTile>
	)
}

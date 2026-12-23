import { useTranslation } from "react-i18next"

import { WarningTriangleIcon } from "@/components/Icons"
import {
	BoardActionGrid,
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricTile,
} from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface IncidentsPanelProps {
	incidents: Schema.OperationsOverviewIncidents
}

export function IncidentsPanel({ incidents }: IncidentsPanelProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()

	return (
		<MetricTile
			title={ t("views.operations.overview.incidents.title") }
			icon={ <WarningTriangleIcon size={ 16 } /> }
			tone={ incidents.awaiting_agency_count > 0 ? "alert" : "default" }
		>
			<MetricLine
				label={ t("views.operations.overview.incidents.open") }
				value={ <CountChip value={ incidents.open_count } /> }
				href={ Routes.incidentReports({ status: "open" }) }
			/>
			<MetricLine
				label={ t("views.operations.overview.incidents.awaiting_agency") }
				value={ <CountChip value={ incidents.awaiting_agency_count } alert={ incidents.awaiting_agency_count > 0 } /> }
			/>
			<BoardActionGrid>
				<BoardActionTile
					href={ Routes.incidentReports() }
					title={ t("views.operations.overview.incidents.view_all") }
					hint={ t("views.operations.overview.incidents.view_all_hint") }
				/>
				{ can("incident_reports", "create") && (
					<BoardActionTile
						href={ Routes.newIncidentReport() }
						title={ t("views.operations.overview.incidents.new") }
						hint={ t("views.operations.overview.incidents.new_hint") }
					/>
				) }
			</BoardActionGrid>
		</MetricTile>
	)
}

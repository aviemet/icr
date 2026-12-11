import { useTranslation } from "react-i18next"

import { PeopleIcon } from "@/components/Icons"
import { CountChip, DefinitionItem, DefinitionList, MetricTile } from "@/features"

interface CaseloadMetricsProps {
	facilitatorCount: number
	clientsOnCaseloadCount: number
	unassignedCount: number
}

export function CaseloadMetrics({
	facilitatorCount,
	clientsOnCaseloadCount,
	unassignedCount,
}: CaseloadMetricsProps) {
	const { t } = useTranslation()
	const hasUnassigned = unassignedCount > 0

	return (
		<MetricTile
			title={ t("views.caseloads.metrics.title") }
			tone={ hasUnassigned ? "alert" : "default" }
			icon={ <PeopleIcon size={ 16 } /> }
		>
			<DefinitionList>
				<DefinitionItem
					label={ t("views.caseloads.metrics.facilitators") }
					value={ facilitatorCount }
				/>
				<DefinitionItem
					label={ t("views.caseloads.metrics.on_caseload") }
					value={ clientsOnCaseloadCount }
				/>
				<DefinitionItem
					label={ t("views.caseloads.metrics.unassigned") }
					value={ <CountChip value={ unassignedCount } alert={ hasUnassigned } /> }
				/>
			</DefinitionList>
		</MetricTile>
	)
}

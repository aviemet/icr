import { useTranslation } from "react-i18next"

import { MedicationIcon } from "@/components/Icons"
import { OVERSIGHT_TABS, type OversightCounts } from "@/domains/Mar/Oversight/oversight"
import {
	BoardActionGrid,
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricTile,
} from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

export interface DashboardMedications {
	counts: OversightCounts
	caseload_only: boolean
}

interface MedicationsPanelProps {
	medications: DashboardMedications
}

export function MedicationsPanel({ medications }: MedicationsPanelProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const needsAttention = OVERSIGHT_TABS.some(tab => medications.counts[tab] > 0)

	return (
		<MetricTile
			title={ medications.caseload_only ? t("views.dashboard.medications.title_caseload") : t("views.dashboard.medications.title") }
			icon={ <MedicationIcon size={ 16 } /> }
			tone={ needsAttention ? "alert" : "default" }
		>
			{ OVERSIGHT_TABS.map(tab => (
				<MetricLine
					key={ tab }
					label={ t(`views.medications.oversight.tabs.${tab}`) }
					value={ <CountChip value={ medications.counts[tab] } alert={ medications.counts[tab] > 0 } /> }
					href={ Routes.marOversight({ tab, caseload: medications.caseload_only }) }
				/>
			)) }
			<BoardActionGrid>
				<BoardActionTile
					href={ Routes.marOversight({ caseload: medications.caseload_only }) }
					title={ t("views.dashboard.medications.open_oversight") }
					hint={ t("views.dashboard.medications.open_oversight_hint") }
				/>
				{ can("mar/administrations", "med_pass") && (
					<BoardActionTile
						href={ Routes.medPass() }
						title={ t("views.dashboard.medications.open_med_pass") }
						hint={ t("views.dashboard.medications.open_med_pass_hint") }
					/>
				) }
			</BoardActionGrid>
		</MetricTile>
	)
}

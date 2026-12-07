import { useTranslation } from "react-i18next"

import { ComplianceHistoryPanel } from "@/features"
import { Routes } from "@/lib"

interface ComplianceHistoryProps {
	household: Schema.HouseholdsShow
}

export function ComplianceHistory({ household }: ComplianceHistoryProps) {
	const { t } = useTranslation()

	return (
		<ComplianceHistoryPanel
			submissions={ household.compliance_form_submissions ?? [] }
			startUrl={ Routes.householdComplianceFormSubmissions(household.slug) }
			labels={ {
				title: t("views.households.show.compliance.title"),
				empty: t("views.households.show.compliance.empty"),
				start: t("views.households.show.compliance.start"),
				due: t("views.households.show.compliance.due"),
				noDate: t("views.households.show.compliance.no_date"),
				continue: t("views.households.show.compliance.continue"),
				view: t("views.households.show.compliance.view"),
			} }
		/>
	)
}

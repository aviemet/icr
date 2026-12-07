import { useTranslation } from "react-i18next"

import { ComplianceHistoryPanel } from "@/features"
import { Routes } from "@/lib"

interface ComplianceHistoryProps {
	client: Schema.ClientsShow
}

export function ComplianceHistory({ client }: ComplianceHistoryProps) {
	const { t } = useTranslation()

	return (
		<ComplianceHistoryPanel
			submissions={ client.compliance_form_submissions ?? [] }
			startUrl={ Routes.clientComplianceFormSubmissions(client.slug) }
			labels={ {
				title: t("views.clients.show.compliance.title"),
				empty: t("views.clients.show.compliance.empty"),
				start: t("views.clients.show.compliance.start"),
				due: t("views.clients.show.compliance.due"),
				noDate: t("views.clients.show.compliance.no_date"),
				continue: t("views.clients.show.compliance.continue"),
				view: t("views.clients.show.compliance.view"),
			} }
		/>
	)
}

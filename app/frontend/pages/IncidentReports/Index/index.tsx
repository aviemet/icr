import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { IncidentReportTable } from "@/domains/IncidentReports/Table"
import { IndexPageTemplate } from "@/features"
import { Routes, withLayout } from "@/lib"

interface IncidentReportIndexProps {
	incident_reports: Schema.IncidentReportsIndex[]
	pagination: Schema.Pagination
}

const IncidentReportsIndex = ({ incident_reports, pagination }: IncidentReportIndexProps) => {
	const { t } = useTranslation()

	return (
		<IndexPageTemplate
			title={ t("views.incident_reports.index.title") }
			model="incident_reports"
			pagination={ pagination }
			dense
			deleteRoute={ Routes.incidentReports() }
			actions={ [
				{ label: t("views.incident_reports.index.new"), href: Routes.newIncidentReport(), icon: <NewIcon /> },
			] }
		>
			<IncidentReportTable records={ incident_reports } model="incident_reports" />
		</IndexPageTemplate>
	)
}

export default withLayout(IncidentReportsIndex, "operations")

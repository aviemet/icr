import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { IncidentReportForm } from "@/domains/IncidentReports/Form"
import { Routes } from "@/lib"

interface EditIncidentReportProps {
	incident_report: Schema.IncidentReportsEdit
}

const EditIncidentReport = ({ incident_report }: EditIncidentReportProps) => {
	const { t } = useTranslation()
	const title = t("views.incident_reports.edit.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
			{ title: t("views.incident_reports.show.title"), href: Routes.incidentReport(incident_report.id) },
			{ title },
		] }>
			<Section>
				<Title>{ title }</Title>

				<IncidentReportForm
					method="put"
					to={ Routes.incidentReport(incident_report.id) }
					incident_report={ incident_report }
				/>
			</Section>
		</Page>
	)
}

export default EditIncidentReport

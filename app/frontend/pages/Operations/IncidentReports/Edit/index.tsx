import { useTranslation } from "react-i18next"

import { IncidentReportForm } from "@/domains/IncidentReports/Form"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface EditIncidentReportProps {
	incident_report: Schema.IncidentReportsEdit
	regional_center_options?: Schema.RegionalCentersOptions[]
}

const EditIncidentReport = ({ incident_report, regional_center_options = [] }: EditIncidentReportProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.incident_reports.edit.title")
	const showPath = Routes.incidentReport(incident_report.id)

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title: t("views.incident_reports.show.title"), href: showPath },
				{ title },
			] }
		>
			<IncidentReportForm
				method="put"
				to={ showPath }
				incident_report={ incident_report }
				cancelRoute={ showPath }
				regionalCenterOptions={ regional_center_options }
			/>
		</RecordFormPage>
	)
}

export default withLayout(EditIncidentReport, "operations")

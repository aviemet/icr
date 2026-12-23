import { useTranslation } from "react-i18next"

import { IncidentReportForm } from "@/domains/IncidentReports/Form"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface INewIncidentReportProps {
	incident_report: Schema.IncidentReportsFormData
	regional_center_options?: Schema.RegionalCentersOptions[]
}

const NewIncidentReport = ({ regional_center_options = [], ...data }: INewIncidentReportProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.incident_reports.new.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title },
			] }
		>
			<IncidentReportForm
				to={ Routes.incidentReports() }
				regionalCenterOptions={ regional_center_options }
				{ ...data }
			/>
		</RecordFormPage>
	)
}

export default withLayout(NewIncidentReport, "operations")

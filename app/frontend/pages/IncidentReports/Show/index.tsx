import { useTranslation } from "react-i18next"

import { EditButton } from "@/components/Button"
import { IncidentReportShow } from "@/domains/IncidentReports/Show"
import { SirExportLinks } from "@/domains/IncidentReports/SirExportLinks"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface ShowIncidentReportProps {
	incident_report: Schema.IncidentReportsShow
}

const ShowIncidentReport = ({ incident_report }: ShowIncidentReportProps) => {
	const { t } = useTranslation()
	const title = t("views.incident_reports.show.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title },
			] }
			actions={ (
				<>
					<SirExportLinks exports={ incident_report.sir_exports ?? [] } />
					<EditButton
						href={ Routes.editIncidentReport(incident_report.id) }
						label={ title }
					/>
				</>
			) }
		>
			<IncidentReportShow incident_report={ incident_report } />
		</RecordFormPage>
	)
}

export default ShowIncidentReport

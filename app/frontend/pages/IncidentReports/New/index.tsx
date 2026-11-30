import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { IncidentReportForm } from "@/domains/IncidentReports/Form"
import { Routes } from "@/lib"

interface INewIncidentReportProps {
	incident_report: Schema.IncidentReportsFormData
}

const NewIncidentReport = ({ ...data }: INewIncidentReportProps) => {
	const { t } = useTranslation()
	const title = t("views.incident_reports.new.title")

	return (
		<Page title={ title }>

			<Section>
				<Title>{ title }</Title>

				<IncidentReportForm
					to={ Routes.incidentReports() }
					{ ...data }
				/>
			</Section>

		</Page>
	)
}

export default NewIncidentReport

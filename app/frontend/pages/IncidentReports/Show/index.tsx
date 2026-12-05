import { useTranslation } from "react-i18next"

import { DangerousHtml, Link } from "@/components"
import { EditButton } from "@/components/Button"
import { DateTimeFormatter } from "@/components/Formatters"
import { CollectionPanel, MetricLine, MetricTile, RecordFormPage, RecordRow } from "@/features"
import { Routes } from "@/lib"

function hasRichText(html?: string | null) {
	if(!html) return false
	return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim().length > 0
}

interface ShowIncidentReportProps {
	incident_report: Schema.IncidentReportsShow
}

const ShowIncidentReport = ({ incident_report }: ShowIncidentReportProps) => {
	const { t } = useTranslation()
	const title = t("views.incident_reports.show.title")
	const doctor = incident_report.doctor
	const client = incident_report.client

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title },
			] }
			actions={ (
				<EditButton
					href={ Routes.editIncidentReport(incident_report.id) }
					label={ title }
				/>
			) }
		>
			<MetricTile title={ t("views.incident_reports.show.details") }>
				<MetricLine
					label={ t("views.incident_reports.show.client") }
					value={ client
						? (
							<Link href={ Routes.client(client.slug) }>
								{ client.person?.name || client.name }
							</Link>
						)
						: "-" }
				/>
				<MetricLine
					label={ t("views.incident_reports.show.doctor") }
					value={ doctor
						? (
							<Link href={ Routes.doctor(doctor.slug) }>
								{ doctor.person?.name || doctor.name }
							</Link>
						)
						: "-" }
				/>
				<MetricLine
					label={ t("views.incident_reports.show.occurred") }
					value={ incident_report.occurred_at
						? <DateTimeFormatter>{ incident_report.occurred_at }</DateTimeFormatter>
						: "-" }
				/>
				<MetricLine
					label={ t("views.incident_reports.show.reported") }
					value={ incident_report.reported_at
						? <DateTimeFormatter>{ incident_report.reported_at }</DateTimeFormatter>
						: "-" }
				/>
				<MetricLine label={ t("views.incident_reports.show.location") } value={ incident_report.location || "-" } />
				<MetricLine
					label={ t("views.incident_reports.show.description") }
					value={ hasRichText(incident_report.description)
						? <DangerousHtml>{ incident_report.description }</DangerousHtml>
						: "-" }
				/>
			</MetricTile>

			<CollectionPanel
				title={ t("views.incident_reports.show.hospital_visits") }
				count={ incident_report.hospital_visits.length }
				emptyLabel={ t("views.incident_reports.show.hospital_visits_empty") }
			>
				{ incident_report.hospital_visits.map(visit => (
					<RecordRow
						key={ visit.id }
						title={ visit.hospital_name }
						meta={ (
							<>
								{ visit.reason && <span>{ visit.reason }</span> }
								<span>
									{ visit.admitted_at
										? <DateTimeFormatter>{ visit.admitted_at }</DateTimeFormatter>
										: "-" }
									{ " - " }
									{ visit.discharged_at
										? <DateTimeFormatter>{ visit.discharged_at }</DateTimeFormatter>
										: t("views.incident_reports.show.ongoing") }
								</span>
							</>
						) }
					/>
				)) }
			</CollectionPanel>
		</RecordFormPage>
	)
}

export default ShowIncidentReport

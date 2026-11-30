import { useTranslation } from "react-i18next"

import { Group, Link, Page, Section, Stack, Text, Title } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CollectionPanel, MetricLine, MetricTile, RecordRow } from "@/features"
import { Routes } from "@/lib"

interface ShowIncidentReportProps {
	incident_report: Schema.IncidentReportsShow
}

const ShowIncidentReport = ({ incident_report }: ShowIncidentReportProps) => {
	const { t } = useTranslation()
	const title = t("views.incident_reports.show.title")
	const doctor = incident_report.doctor
	const client = incident_report.client

	return (
		<Page
			title={ title }
			breadcrumbs={ [
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title },
			] }
		>
			<Stack gap="lg">
				<Section>
					<Group justify="space-between" align="center">
						<Title order={ 2 }>{ title }</Title>
						<Link as="button" href={ Routes.editIncidentReport(incident_report.id) } buttonProps={ { variant: "light" } }>
							{ t("views.common.actions.edit") }
						</Link>
					</Group>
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
							value={ <Text size="sm">{ incident_report.description || "-" }</Text> }
						/>
					</MetricTile>
				</Section>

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
			</Stack>
		</Page>
	)
}

export default ShowIncidentReport

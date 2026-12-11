import { useTranslation } from "react-i18next"

import { DangerousHtml, Link } from "@/components"
import { EditButton } from "@/components/Button"
import { DateTimeFormatter } from "@/components/Formatters"
import { SirExportLinks } from "@/domains/IncidentReports/SirExportLinks"
import { sirTypeLabel } from "@/domains/IncidentReports/sirTypeGroups"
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
				<>
					<SirExportLinks exports={ incident_report.sir_exports ?? [] } />
					<EditButton
						href={ Routes.editIncidentReport(incident_report.id) }
						label={ title }
					/>
				</>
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
				<MetricLine label={ t("views.incident_reports.form.regional_center") } value={ incident_report.regional_center?.name || "-" } />
				<MetricLine label={ t("views.incident_reports.form.client_name") } value={ incident_report.client_name || "-" } />
				<MetricLine label={ t("views.incident_reports.form.client_dob") } value={ incident_report.client_dob || "-" } />
				<MetricLine label={ t("views.incident_reports.form.client_sex") } value={ incident_report.client_sex || "-" } />
				<MetricLine label={ t("views.incident_reports.form.client_uci") } value={ incident_report.client_uci || "-" } />
				<MetricLine label={ t("views.incident_reports.form.client_address") } value={ incident_report.client_address || "-" } />
				<MetricLine label={ t("views.incident_reports.form.case_manager_name") } value={ incident_report.case_manager_name || "-" } />
				<MetricLine label={ t("views.incident_reports.form.report_date") } value={ incident_report.report_date ? String(incident_report.report_date) : "-" } />
				<MetricLine label={ t("views.incident_reports.form.regional_center_notified_person") } value={ incident_report.regional_center_notified_person || "-" } />
				<MetricLine label={ t("views.incident_reports.form.incident_date_certainty") } value={ incident_report.incident_date_certainty || "-" } />
				<MetricLine label={ t("views.incident_reports.form.incident_time_certainty") } value={ incident_report.incident_time_certainty || "-" } />
				<MetricLine
					label={ t("views.incident_reports.form.incident_types") }
					value={ incident_report.incident_types?.length ? incident_report.incident_types.map(sirTypeLabel).join(", ") : "-" }
				/>
				<MetricLine label={ t("views.incident_reports.form.incident_type_other") } value={ incident_report.incident_type_other || "-" } />
				<MetricLine label={ t("views.incident_reports.form.crime_type_other") } value={ incident_report.crime_type_other || "-" } />
				<MetricLine label={ t("views.incident_reports.form.hospital_type_other") } value={ incident_report.hospital_type_other || "-" } />
				<MetricLine label={ t("views.incident_reports.form.other_type_specify") } value={ incident_report.other_type_specify || "-" } />
				<MetricLine label={ t("views.incident_reports.form.last_fall_on") } value={ incident_report.last_fall_on ? String(incident_report.last_fall_on) : "-" } />
				<MetricLine label={ t("views.incident_reports.form.medical_treatment") } value={ incident_report.medical_treatment || "-" } />
				<MetricLine label={ t("views.incident_reports.form.treating_physician") } value={ incident_report.treating_physician || "-" } />
				<MetricLine label={ t("views.incident_reports.form.hospital_name") } value={ incident_report.hospital_name || "-" } />
				<MetricLine label={ t("views.incident_reports.form.perpetrator_relationship") } value={ incident_report.perpetrator_relationship || "-" } />
				<MetricLine label={ t("views.incident_reports.form.location_kind") } value={ incident_report.location_kind || "-" } />
				<MetricLine label={ t("views.incident_reports.form.other_custodian_name") } value={ incident_report.other_custodian_name || "-" } />
				<MetricLine label={ t("views.incident_reports.form.other_custodian_address") } value={ incident_report.other_custodian_address || "-" } />
				<MetricLine label={ t("views.incident_reports.form.other_custodian_city_zip") } value={ incident_report.other_custodian_city_zip || "-" } />
				<MetricLine label={ t("views.incident_reports.form.other_custodian_phone") } value={ incident_report.other_custodian_phone || "-" } />
				<MetricLine label={ t("views.incident_reports.form.ccl_contacted") } value={ incident_report.ccl_contacted ? [incident_report.ccl_contacted_on, incident_report.ccl_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.ccl_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.cps_contacted") } value={ incident_report.cps_contacted ? [incident_report.cps_contacted_on, incident_report.cps_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.cps_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.parent_guardian_contacted") } value={ incident_report.parent_guardian_contacted ? [incident_report.parent_guardian_contacted_on, incident_report.parent_guardian_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.parent_guardian_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.police_contacted") } value={ incident_report.police_contacted ? [incident_report.police_contacted_on, incident_report.police_contact_name, incident_report.police_badge].filter(Boolean).join(" ") || t("views.incident_reports.form.police_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.dhs_contacted") } value={ incident_report.dhs_contacted ? [incident_report.dhs_contacted_on, incident_report.dhs_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.dhs_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.aps_contacted") } value={ incident_report.aps_contacted ? [incident_report.aps_contacted_on, incident_report.aps_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.aps_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.ltco_contacted") } value={ incident_report.ltco_contacted ? [incident_report.ltco_contacted_on, incident_report.ltco_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.ltco_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.other_agency_contacted") } value={ incident_report.other_agency_contacted ? [incident_report.other_agency_label, incident_report.other_agency_contacted_on, incident_report.other_agency_contact_name].filter(Boolean).join(" ") || t("views.incident_reports.form.other_agency_contacted") : "-" } />
				<MetricLine label={ t("views.incident_reports.form.individual_priority") } value={ incident_report.individual_priority || "-" } />
				<MetricLine label={ t("views.incident_reports.form.immediate_action") } value={ incident_report.immediate_action || "-" } />
				<MetricLine label={ t("views.incident_reports.form.prevention_plan") } value={ incident_report.prevention_plan || "-" } />
				<MetricLine label={ t("views.incident_reports.form.witnesses") } value={ incident_report.witnesses || "-" } />
				<MetricLine label={ t("views.incident_reports.form.optional_comments") } value={ incident_report.optional_comments || "-" } />
				<MetricLine label={ t("views.incident_reports.form.reporting_person_name") } value={ incident_report.reporting_person_name || "-" } />
				<MetricLine label={ t("views.incident_reports.form.reporting_person_phone") } value={ incident_report.reporting_person_phone || "-" } />
				<MetricLine label={ t("views.incident_reports.form.signature_text") } value={ incident_report.signature_text || "-" } />
				<MetricLine label={ t("views.incident_reports.form.signed_on") } value={ incident_report.signed_on ? String(incident_report.signed_on) : "-" } />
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

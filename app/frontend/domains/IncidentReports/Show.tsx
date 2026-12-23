import { useTranslation } from "react-i18next"

import { Badge, DangerousHtml, Link } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { plainTextFromHtml } from "@/domains/Trainings/plainTextFromHtml"
import { CollectionPanel, DateRangeMeta, DefinitionItem, DefinitionList, FormBandSection, MetricTile, RecordRow } from "@/features"
import { Routes } from "@/lib"

import * as classes from "./Show.css"
import { sirAnswer, sirOptionLabel, sirTypeLabel, type SirAgency, type SirTypeOption } from "./sirTypeGroups"

function hasRichText(html?: string | null) {
	return plainTextFromHtml(html).length > 0
}

function catalogLabel(value: string | null | undefined, options: SirTypeOption[]) {
	if(!value) return null
	return sirOptionLabel(value, options)
}

function agencyValue(report: Schema.IncidentReportsShow, agency: SirAgency) {
	if(sirAnswer(report, agency.contacted) !== true) return null

	const detail = [
		sirAnswer(report, agency.contacted_on),
		sirAnswer(report, agency.contact_name),
		...agency.extra_fields.map(field => sirAnswer(report, field.key)),
	].filter(value => value !== null && value !== undefined && String(value).trim() !== "")
		.map(value => String(value))
		.join(" · ")

	return detail || agency.label
}

interface IncidentReportShowProps {
	incident_report: Schema.IncidentReportsShow
}

export function IncidentReportShow({ incident_report }: IncidentReportShowProps) {
	const { t } = useTranslation()
	const doctor = incident_report.doctor
	const client = incident_report.client
	const sirForm = incident_report.sir_form
	const isFir = incident_report.report_type === "fir"
	const showMedError = incident_report.fir_category === "medication_error"
		|| Boolean(incident_report.medication_name)
		|| Boolean(incident_report.med_error_type)
	const typeLabels = incident_report.incident_types?.length
		? incident_report.incident_types.map(value => sirTypeLabel(value, sirForm.type_groups)).join(", ")
		: null

	return (
		<>
			<MetricTile title={ t("views.incident_reports.show.details") }>
				<DefinitionList className={ classes.fields }>
					<DefinitionItem
						label={ t("views.incident_reports.show.report_type") }
						value={ (
							<Badge
								variant="light"
								color={ isFir ? "orange" : "blue" }
								size="sm"
							>
								{ t(`views.incident_reports.report_types.${isFir ? "fir_full" : "sir_full"}`) }
							</Badge>
						) }
					/>
					<DefinitionItem
						label={ t("views.incident_reports.show.client") }
						value={ client
							? (
								<Link href={ Routes.client(client.slug) }>
									{ client.person?.name || client.name }
								</Link>
							)
							: null }
					/>
					<DefinitionItem
						label={ t("views.incident_reports.show.doctor") }
						value={ doctor
							? (
								<Link href={ Routes.doctor(doctor.slug) }>
									{ doctor.person?.name || doctor.name }
								</Link>
							)
							: null }
					/>
					<DefinitionItem
						label={ t("views.incident_reports.show.occurred") }
						value={ incident_report.occurred_at
							? <DateTimeFormatter>{ incident_report.occurred_at }</DateTimeFormatter>
							: null }
					/>
					<DefinitionItem
						label={ t("views.incident_reports.show.reported") }
						value={ incident_report.reported_at
							? <DateTimeFormatter>{ incident_report.reported_at }</DateTimeFormatter>
							: null }
					/>
					{ incident_report.finalized_at && (
						<DefinitionItem
							label={ t("views.incident_reports.show.finalized") }
							value={ <DateTimeFormatter>{ incident_report.finalized_at }</DateTimeFormatter> }
						/>
					) }
					<DefinitionItem
						label={ t("views.incident_reports.show.location") }
						value={ incident_report.location }
						fullWidth
					/>
					<DefinitionItem
						label={ t("views.incident_reports.show.description") }
						value={ hasRichText(incident_report.description)
							? <DangerousHtml>{ incident_report.description }</DangerousHtml>
							: null }
						fullWidth
					/>
				</DefinitionList>

				{ isFir
					? (
						<>
							<FormBandSection title={ t("views.incident_reports.show.fir_details") } divided className={ classes.section }>
								<DefinitionList className={ classes.fields }>
									<DefinitionItem
										label={ t("views.incident_reports.form.fir_category") }
										value={ incident_report.fir_category
											? t(`views.incident_reports.fir_categories.${incident_report.fir_category}`)
											: null }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.follow_up_required") }
										value={ incident_report.follow_up_required ? t("views.incident_reports.show.answer_yes") : t("views.incident_reports.show.answer_no") }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.immediate_action_taken") }
										value={ incident_report.immediate_action_taken }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.follow_up_notes") }
										value={ incident_report.follow_up_notes }
										fullWidth
									/>
								</DefinitionList>
							</FormBandSection>

							{ showMedError && (
								<FormBandSection title={ t("views.incident_reports.show.med_error_details") } divided className={ classes.section }>
									<DefinitionList className={ classes.fields }>
										<DefinitionItem
											label={ t("views.incident_reports.form.medication_name") }
											value={ incident_report.medication_name }
										/>
										<DefinitionItem
											label={ t("views.incident_reports.form.med_error_type") }
											value={ incident_report.med_error_type
												? t(`views.incident_reports.med_error_types.${incident_report.med_error_type}`)
												: null }
										/>
										<DefinitionItem
											label={ t("views.incident_reports.form.prescriber_notified") }
											value={ incident_report.prescriber_notified ? t("views.incident_reports.show.answer_yes") : t("views.incident_reports.show.answer_no") }
										/>
										<DefinitionItem
											label={ t("views.incident_reports.form.pharmacy_notified") }
											value={ incident_report.pharmacy_notified ? t("views.incident_reports.show.answer_yes") : t("views.incident_reports.show.answer_no") }
										/>
										<DefinitionItem
											label={ t("views.incident_reports.form.family_notified") }
											value={ incident_report.family_notified ? t("views.incident_reports.show.answer_yes") : t("views.incident_reports.show.answer_no") }
										/>
									</DefinitionList>
								</FormBandSection>
							) }
						</>
					)
					: (
						<>
							<FormBandSection title={ t("views.incident_reports.form.sir_identity") } divided className={ classes.section }>
								<DefinitionList className={ classes.fields }>
									<DefinitionItem
										label={ t("views.incident_reports.form.regional_center") }
										value={ incident_report.regional_center?.name }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.client_name") }
										value={ incident_report.client_name }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.client_dob") }
										value={ incident_report.client_dob }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.client_sex") }
										value={ catalogLabel(incident_report.client_sex, sirForm.option_lists.client_sex) }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.client_uci") }
										value={ incident_report.client_uci }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.client_address") }
										value={ incident_report.client_address }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.case_manager_name") }
										value={ incident_report.case_manager_name }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.report_date") }
										value={ incident_report.report_date
											? <DateTimeFormatter>{ incident_report.report_date }</DateTimeFormatter>
											: null }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.regional_center_notified_person") }
										value={ incident_report.regional_center_notified_person }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.incident_date_certainty") }
										value={ catalogLabel(incident_report.incident_date_certainty, sirForm.option_lists.certainty) }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.incident_time_certainty") }
										value={ catalogLabel(incident_report.incident_time_certainty, sirForm.option_lists.certainty) }
									/>
								</DefinitionList>
							</FormBandSection>

							<FormBandSection title={ t("views.incident_reports.form.incident_types") } divided className={ classes.section }>
								<DefinitionList className={ classes.fields }>
									<DefinitionItem
										label={ t("views.incident_reports.form.incident_types") }
										value={ typeLabels }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.incident_type_other") }
										value={ incident_report.incident_type_other }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.crime_type_other") }
										value={ incident_report.crime_type_other }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.hospital_type_other") }
										value={ incident_report.hospital_type_other }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.other_type_specify") }
										value={ incident_report.other_type_specify }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.last_fall_on") }
										value={ incident_report.last_fall_on
											? <DateTimeFormatter>{ incident_report.last_fall_on }</DateTimeFormatter>
											: null }
									/>
								</DefinitionList>
							</FormBandSection>

							<FormBandSection title={ t("views.incident_reports.form.medical") } divided className={ classes.section }>
								<DefinitionList className={ classes.fields }>
									<DefinitionItem
										label={ t("views.incident_reports.form.medical_treatment") }
										value={ incident_report.medical_treatment }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.treating_physician") }
										value={ incident_report.treating_physician }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.hospital_name") }
										value={ incident_report.hospital_name }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.perpetrator_relationship") }
										value={ catalogLabel(incident_report.perpetrator_relationship, sirForm.option_lists.perpetrator_relationship) }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.location_kind") }
										value={ catalogLabel(incident_report.location_kind, sirForm.option_lists.location_kind) }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.other_custodian_name") }
										value={ incident_report.other_custodian_name }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.other_custodian_address") }
										value={ incident_report.other_custodian_address }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.other_custodian_city_zip") }
										value={ incident_report.other_custodian_city_zip }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.other_custodian_phone") }
										value={ incident_report.other_custodian_phone }
									/>
								</DefinitionList>
							</FormBandSection>

							<FormBandSection title={ t("views.incident_reports.form.agencies") } divided className={ classes.section }>
								<DefinitionList className={ classes.fields }>
									{ sirForm.agencies.map(agency => (
										<DefinitionItem
											key={ agency.key }
											label={ agency.label }
											value={ agencyValue(incident_report, agency) }
										/>
									)) }
								</DefinitionList>
							</FormBandSection>

							<FormBandSection title={ t("views.incident_reports.form.narratives") } divided className={ classes.section }>
								<DefinitionList className={ classes.fields }>
									<DefinitionItem
										label={ t("views.incident_reports.form.individual_priority") }
										value={ incident_report.individual_priority }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.immediate_action") }
										value={ incident_report.immediate_action }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.prevention_plan") }
										value={ incident_report.prevention_plan }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.witnesses") }
										value={ incident_report.witnesses }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.optional_comments") }
										value={ incident_report.optional_comments }
										fullWidth
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.reporting_person_name") }
										value={ incident_report.reporting_person_name }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.reporting_person_phone") }
										value={ incident_report.reporting_person_phone }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.signature_text") }
										value={ incident_report.signature_text }
									/>
									<DefinitionItem
										label={ t("views.incident_reports.form.signed_on") }
										value={ incident_report.signed_on
											? <DateTimeFormatter>{ incident_report.signed_on }</DateTimeFormatter>
											: null }
									/>
								</DefinitionList>
							</FormBandSection>
						</>
					) }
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
								<DateRangeMeta
									starts={ visit.admitted_at }
									ends={ visit.discharged_at }
									currentLabel={ t("views.incident_reports.show.ongoing") }
								/>
							</>
						) }
					/>
				)) }
			</CollectionPanel>
		</>
	)
}

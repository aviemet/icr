import clsx from "clsx"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Checkbox, DateInput, DateTimeInput, RadioGroup, RegionalCenterSelect, RichText, Select, Textarea, TextInput } from "@/components/Inputs"
import { CategoriesDropdown, ClientsDropdown, DoctorsDropdown, EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { pageChrome } from "@/components/PageChrome"
import { FormBand, FormBandStack } from "@/features"
import { type HTTPVerb } from "@/lib"

import { IncidentTypeChecks } from "./IncidentTypeChecks"

type IncidentReportFormRecord = Schema.IncidentReportsFormData | Schema.IncidentReportsEdit

type TIncidentReportFormData = {
	incident_report: IncidentReportFormRecord
}

export interface IncidentReportFormProps {
	to: string
	method?: HTTPVerb
	incident_report: IncidentReportFormRecord
	cancelRoute?: string
	regionalCenterOptions?: Schema.RegionalCentersOptions[]
}

const shortSpan = { xs: 12, sm: 6, md: 4 } as const

export function IncidentReportForm({
	method = "post",
	to,
	incident_report,
	cancelRoute,
	regionalCenterOptions = [],
}: IncidentReportFormProps) {
	const { t } = useTranslation()
	const sirForm = incident_report.sir_form
	const [reportType, setReportType] = useState<string>(incident_report.report_type ?? "sir")
	const [firCategory, setFirCategory] = useState<string>(incident_report.fir_category ?? "")
	const isFir = reportType === "fir"

	const reportTypeOptions = [
		{ value: "sir", label: t("views.incident_reports.report_types.sir_full") },
		{ value: "fir", label: t("views.incident_reports.report_types.fir_full") },
	]

	const firCategoryOptions = [
		{ value: "medication_error", label: t("views.incident_reports.fir_categories.medication_error") },
		{ value: "behavioral", label: t("views.incident_reports.fir_categories.behavioral") },
		{ value: "fall_no_injury", label: t("views.incident_reports.fir_categories.fall_no_injury") },
		{ value: "property_damage", label: t("views.incident_reports.fir_categories.property_damage") },
		{ value: "staff_concern", label: t("views.incident_reports.fir_categories.staff_concern") },
		{ value: "other", label: t("views.incident_reports.fir_categories.other") },
	]

	const medErrorTypeOptions = [
		{ value: "missed_dose", label: t("views.incident_reports.med_error_types.missed_dose") },
		{ value: "wrong_dose", label: t("views.incident_reports.med_error_types.wrong_dose") },
		{ value: "wrong_time", label: t("views.incident_reports.med_error_types.wrong_time") },
		{ value: "wrong_medication", label: t("views.incident_reports.med_error_types.wrong_medication") },
		{ value: "count_discrepancy", label: t("views.incident_reports.med_error_types.count_discrepancy") },
		{ value: "refused", label: t("views.incident_reports.med_error_types.refused") },
		{ value: "other", label: t("views.incident_reports.med_error_types.other") },
	]

	return (
		<Form<TIncidentReportFormData>
			action={ to }
			initialData={ {
				incident_report: {
					...incident_report,
					report_type: incident_report.report_type ?? "sir",
					incident_types: incident_report.incident_types ?? [],
				},
			} }
			method={ method }
		>
			<FormBandStack>
				<FormBand title={ t("views.incident_reports.show.details") }>
					<Grid>
						<Grid.Col span={ shortSpan }>
							<Select
								name="incident_report.report_type"
								label={ t("views.incident_reports.form.report_type") }
								options={ reportTypeOptions }
								allowDeselect={ false }
								onChange={ value => setReportType(value ?? "sir") }
							/>
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<ClientsDropdown name="incident_report.client_id" required />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<CategoriesDropdown
								name="incident_report.category_id"
								categoryType="IncidentReport"
								label={ t("views.incident_reports.form.category") }
								required
							/>
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<EmployeesDropdown
								name="incident_report.reported_by_id"
								label={ t("views.incident_reports.form.reported_by") }
								valueKey="person_id"
								required
							/>
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<EmployeesDropdown
								name="incident_report.reported_to_id"
								label={ t("views.incident_reports.form.reported_to") }
								valueKey="person_id"
								required
							/>
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DoctorsDropdown name="incident_report.doctor_id" />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateTimeInput name="incident_report.occurred_at" label={ t("views.incident_reports.form.occurred_at") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateTimeInput name="incident_report.reported_at" label={ t("views.incident_reports.form.reported_at") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateTimeInput name="incident_report.agency_notified_at" label={ t("views.incident_reports.form.agency_notified_at") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.location" label={ t("views.incident_reports.form.location") } />
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<RichText name="incident_report.description" label={ t("views.incident_reports.form.description") } />
						</Grid.Col>
					</Grid>
				</FormBand>

				{ isFir
					? (
						<>
							<FormBand title={ t("views.incident_reports.form.fir_details") }>
								<Grid>
									<Grid.Col span={ shortSpan }>
										<Select
											name="incident_report.fir_category"
											label={ t("views.incident_reports.form.fir_category") }
											options={ firCategoryOptions }
											clearable
											onChange={ value => setFirCategory(value ?? "") }
										/>
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<Checkbox
											name="incident_report.follow_up_required"
											label={ t("views.incident_reports.form.follow_up_required") }
										/>
									</Grid.Col>
									<Grid.Col span={ 12 }>
										<Textarea
											name="incident_report.immediate_action_taken"
											label={ t("views.incident_reports.form.immediate_action_taken") }
										/>
									</Grid.Col>
									<Grid.Col span={ 12 }>
										<Textarea
											name="incident_report.follow_up_notes"
											label={ t("views.incident_reports.form.follow_up_notes") }
										/>
									</Grid.Col>
								</Grid>
							</FormBand>

							{ firCategory === "medication_error" && (
								<FormBand title={ t("views.incident_reports.form.med_error_details") }>
									<Grid>
										<Grid.Col span={ shortSpan }>
											<TextInput
												name="incident_report.medication_name"
												label={ t("views.incident_reports.form.medication_name") }
											/>
										</Grid.Col>
										<Grid.Col span={ shortSpan }>
											<Select
												name="incident_report.med_error_type"
												label={ t("views.incident_reports.form.med_error_type") }
												options={ medErrorTypeOptions }
												clearable
											/>
										</Grid.Col>
										<Grid.Col span={ shortSpan }>
											<Checkbox
												name="incident_report.prescriber_notified"
												label={ t("views.incident_reports.form.prescriber_notified") }
											/>
										</Grid.Col>
										<Grid.Col span={ shortSpan }>
											<Checkbox
												name="incident_report.pharmacy_notified"
												label={ t("views.incident_reports.form.pharmacy_notified") }
											/>
										</Grid.Col>
										<Grid.Col span={ shortSpan }>
											<Checkbox
												name="incident_report.family_notified"
												label={ t("views.incident_reports.form.family_notified") }
											/>
										</Grid.Col>
									</Grid>
								</FormBand>
							) }
						</>
					)
					: (
						<>
							<FormBand title={ t("views.incident_reports.form.sir_identity") }>
								<Grid>
									<Grid.Col span={ shortSpan }>
										<RegionalCenterSelect
											name="incident_report.regional_center_id"
											label={ t("views.incident_reports.form.regional_center") }
											centers={ regionalCenterOptions }
										/>
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.client_name" label={ t("views.incident_reports.form.client_name") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.client_dob" label={ t("views.incident_reports.form.client_dob") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<Select
											name="incident_report.client_sex"
											label={ t("views.incident_reports.form.client_sex") }
											options={ sirForm.option_lists.client_sex }
										/>
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.client_uci" label={ t("views.incident_reports.form.client_uci") } />
									</Grid.Col>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput name="incident_report.client_address" label={ t("views.incident_reports.form.client_address") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.case_manager_name" label={ t("views.incident_reports.form.case_manager_name") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<DateInput name="incident_report.report_date" label={ t("views.incident_reports.form.report_date") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.regional_center_notified_person" label={ t("views.incident_reports.form.regional_center_notified_person") } />
									</Grid.Col>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<RadioGroup
											name="incident_report.incident_date_certainty"
											label={ t("views.incident_reports.form.incident_date_certainty") }
											options={ sirForm.option_lists.certainty }
										/>
									</Grid.Col>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<RadioGroup
											name="incident_report.incident_time_certainty"
											label={ t("views.incident_reports.form.incident_time_certainty") }
											options={ sirForm.option_lists.certainty }
										/>
									</Grid.Col>
								</Grid>
							</FormBand>

							<FormBand title={ t("views.incident_reports.form.incident_types") }>
								<IncidentTypeChecks groups={ sirForm.type_groups } />
								<Grid>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput name="incident_report.incident_type_other" label={ t("views.incident_reports.form.incident_type_other") } />
									</Grid.Col>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput name="incident_report.crime_type_other" label={ t("views.incident_reports.form.crime_type_other") } />
									</Grid.Col>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput name="incident_report.hospital_type_other" label={ t("views.incident_reports.form.hospital_type_other") } />
									</Grid.Col>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput name="incident_report.other_type_specify" label={ t("views.incident_reports.form.other_type_specify") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<DateInput name="incident_report.last_fall_on" label={ t("views.incident_reports.form.last_fall_on") } />
									</Grid.Col>
								</Grid>
							</FormBand>

							<FormBand title={ t("views.incident_reports.form.medical") }>
								<Grid>
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput name="incident_report.medical_treatment" label={ t("views.incident_reports.form.medical_treatment") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.treating_physician" label={ t("views.incident_reports.form.treating_physician") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.hospital_name" label={ t("views.incident_reports.form.hospital_name") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<Select
											name="incident_report.perpetrator_relationship"
											label={ t("views.incident_reports.form.perpetrator_relationship") }
											options={ sirForm.option_lists.perpetrator_relationship }
										/>
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<Select
											name="incident_report.location_kind"
											label={ t("views.incident_reports.form.location_kind") }
											options={ sirForm.option_lists.location_kind }
										/>
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.other_custodian_name" label={ t("views.incident_reports.form.other_custodian_name") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.other_custodian_address" label={ t("views.incident_reports.form.other_custodian_address") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.other_custodian_city_zip" label={ t("views.incident_reports.form.other_custodian_city_zip") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.other_custodian_phone" label={ t("views.incident_reports.form.other_custodian_phone") } />
									</Grid.Col>
								</Grid>
							</FormBand>

							<FormBand title={ t("views.incident_reports.form.agencies") }>
								<Grid>
									{ sirForm.agencies.map(agency => (
										<Grid.Col key={ agency.key } span={ 12 }>
											<Grid>
												<Grid.Col span={ shortSpan }>
													<Checkbox
														name={ `incident_report.${agency.contacted}` }
														label={ agency.label }
													/>
												</Grid.Col>
												<Grid.Col span={ shortSpan }>
													<DateInput
														name={ `incident_report.${agency.contacted_on}` }
														label={ t("views.incident_reports.form.contacted_on") }
													/>
												</Grid.Col>
												<Grid.Col span={ shortSpan }>
													<TextInput
														name={ `incident_report.${agency.contact_name}` }
														label={ t("views.incident_reports.form.contact_name") }
													/>
												</Grid.Col>
												{ agency.extra_fields.map(field => (
													<Grid.Col key={ field.key } span={ shortSpan }>
														<TextInput
															name={ `incident_report.${field.key}` }
															label={ field.label }
														/>
													</Grid.Col>
												)) }
											</Grid>
										</Grid.Col>
									)) }
								</Grid>
							</FormBand>

							<FormBand title={ t("views.incident_reports.form.narratives") }>
								<Grid>
									<Grid.Col span={ 12 }>
										<Textarea name="incident_report.individual_priority" label={ t("views.incident_reports.form.individual_priority") } />
									</Grid.Col>
									<Grid.Col span={ 12 }>
										<Textarea name="incident_report.immediate_action" label={ t("views.incident_reports.form.immediate_action") } />
									</Grid.Col>
									<Grid.Col span={ 12 }>
										<Textarea name="incident_report.prevention_plan" label={ t("views.incident_reports.form.prevention_plan") } />
									</Grid.Col>
									<Grid.Col span={ 12 }>
										<Textarea name="incident_report.witnesses" label={ t("views.incident_reports.form.witnesses") } />
									</Grid.Col>
									<Grid.Col span={ 12 }>
										<Textarea name="incident_report.optional_comments" label={ t("views.incident_reports.form.optional_comments") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.reporting_person_name" label={ t("views.incident_reports.form.reporting_person_name") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.reporting_person_phone" label={ t("views.incident_reports.form.reporting_person_phone") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<TextInput name="incident_report.signature_text" label={ t("views.incident_reports.form.signature_text") } />
									</Grid.Col>
									<Grid.Col span={ shortSpan }>
										<DateInput name="incident_report.signed_on" label={ t("views.incident_reports.form.signed_on") } />
									</Grid.Col>
								</Grid>
							</FormBand>
						</>
					) }

				<Box className={ clsx(pageChrome.tintedSurface) }>
					<Group justify="flex-end">
						<Submit cancelRoute={ cancelRoute }>
							{ incident_report.id
								? t("views.incident_reports.form.update")
								: t("views.incident_reports.form.create") }
						</Submit>
					</Group>
				</Box>
			</FormBandStack>
		</Form>
	)
}

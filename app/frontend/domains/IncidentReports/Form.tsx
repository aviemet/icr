import clsx from "clsx"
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

	return (
		<Form<TIncidentReportFormData>
			action={ to }
			initialData={ {
				incident_report: {
					...incident_report,
					incident_types: incident_report.incident_types ?? [],
				},
			} }
			method={ method }
		>
			<FormBandStack>
				<FormBand title={ t("views.incident_reports.show.details") }>
					<Grid>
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
								options={ [
									{ value: "male", label: t("views.incident_reports.form.sex_male") },
									{ value: "female", label: t("views.incident_reports.form.sex_female") },
									{ value: "other", label: t("views.incident_reports.form.sex_other") },
								] }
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
								options={ [
									{ value: "definitive", label: t("views.incident_reports.form.definitive") },
									{ value: "approximate", label: t("views.incident_reports.form.approximate") },
								] }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6 } }>
							<RadioGroup
								name="incident_report.incident_time_certainty"
								label={ t("views.incident_reports.form.incident_time_certainty") }
								options={ [
									{ value: "definitive", label: t("views.incident_reports.form.definitive") },
									{ value: "approximate", label: t("views.incident_reports.form.approximate") },
								] }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand title={ t("views.incident_reports.form.incident_types") }>
					<IncidentTypeChecks />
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
								options={ [
									{ value: "unknown", label: t("views.incident_reports.form.perpetrator_unknown") },
									{ value: "self", label: t("views.incident_reports.form.perpetrator_self") },
									{ value: "vendor_employee", label: t("views.incident_reports.form.perpetrator_vendor") },
									{ value: "non_vendor", label: t("views.incident_reports.form.perpetrator_non_vendor") },
									{ value: "another_consumer", label: t("views.incident_reports.form.perpetrator_consumer") },
									{ value: "relative", label: t("views.incident_reports.form.perpetrator_relative") },
									{ value: "known_individual", label: t("views.incident_reports.form.perpetrator_known") },
									{ value: "not_applicable", label: t("views.incident_reports.form.perpetrator_na") },
								] }
							/>
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Select
								name="incident_report.location_kind"
								label={ t("views.incident_reports.form.location_kind") }
								options={ [
									{ value: "psychiatric_treatment_center", label: t("views.incident_reports.form.location_psych") },
									{ value: "snf_hospital", label: t("views.incident_reports.form.location_snf") },
									{ value: "consumer_residence", label: t("views.incident_reports.form.location_residence") },
									{ value: "job_site", label: t("views.incident_reports.form.location_job") },
									{ value: "community_setting", label: t("views.incident_reports.form.location_community") },
									{ value: "day_program", label: t("views.incident_reports.form.location_day") },
									{ value: "in_transit", label: t("views.incident_reports.form.location_transit") },
									{ value: "other", label: t("views.incident_reports.form.location_other") },
								] }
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
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.ccl_contacted" label={ t("views.incident_reports.form.ccl_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.ccl_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.ccl_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.cps_contacted" label={ t("views.incident_reports.form.cps_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.cps_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.cps_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.parent_guardian_contacted" label={ t("views.incident_reports.form.parent_guardian_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.parent_guardian_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.parent_guardian_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.police_contacted" label={ t("views.incident_reports.form.police_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.police_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.police_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.police_badge" label={ t("views.incident_reports.form.police_badge") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.dhs_contacted" label={ t("views.incident_reports.form.dhs_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.dhs_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.dhs_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.aps_contacted" label={ t("views.incident_reports.form.aps_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.aps_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.aps_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.ltco_contacted" label={ t("views.incident_reports.form.ltco_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.ltco_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.ltco_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<Checkbox name="incident_report.other_agency_contacted" label={ t("views.incident_reports.form.other_agency_contacted") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.other_agency_label" label={ t("views.incident_reports.form.other_agency_label") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<DateInput name="incident_report.other_agency_contacted_on" label={ t("views.incident_reports.form.contacted_on") } />
						</Grid.Col>
						<Grid.Col span={ shortSpan }>
							<TextInput name="incident_report.other_agency_contact_name" label={ t("views.incident_reports.form.contact_name") } />
						</Grid.Col>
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

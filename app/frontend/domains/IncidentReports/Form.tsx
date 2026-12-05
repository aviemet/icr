import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeInput, TextInput, Textarea } from "@/components/Inputs"
import { CategoriesDropdown, ClientsDropdown, DoctorsDropdown, EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { type HTTPVerb } from "@/lib"

type IncidentReportFormRecord = Schema.IncidentReportsFormData | Schema.IncidentReportsEdit

type TIncidentReportFormData = {
	incident_report: IncidentReportFormRecord
}

export interface IncidentReportFormProps {
	to: string
	method?: HTTPVerb
	incident_report: IncidentReportFormRecord
}

export function IncidentReportForm({ method = "post", to, incident_report, ...props }: IncidentReportFormProps) {
	const { t } = useTranslation()

	return (
		<Form<TIncidentReportFormData>
			action={ to }
			initialData={ { incident_report } }
			method={ method }
			{ ...props }
		>
			<Grid>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<ClientsDropdown name="incident_report.client_id" required />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<CategoriesDropdown
						name="incident_report.category_id"
						categoryType="IncidentReport"
						label={ t("views.incident_reports.form.category") }
						required
					/>
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<EmployeesDropdown
						name="incident_report.reported_by_id"
						label={ t("views.incident_reports.form.reported_by") }
						valueKey="person_id"
						required
					/>
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<EmployeesDropdown
						name="incident_report.reported_to_id"
						label={ t("views.incident_reports.form.reported_to") }
						valueKey="person_id"
						required
					/>
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<DoctorsDropdown name="incident_report.doctor_id" />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<DateTimeInput name="incident_report.occurred_at" label={ t("views.incident_reports.form.occurred_at") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<DateTimeInput name="incident_report.reported_at" label={ t("views.incident_reports.form.reported_at") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<DateTimeInput name="incident_report.agency_notified_at" label={ t("views.incident_reports.form.agency_notified_at") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="incident_report.location" label={ t("views.incident_reports.form.location") } />
				</Grid.Col>
				<Grid.Col>
					<Textarea name="incident_report.description" label={ t("views.incident_reports.form.description") } minRows={ 3 } />
				</Grid.Col>
				<Grid.Col>
					<Submit>
						{ incident_report.id
							? t("views.incident_reports.form.update")
							: t("views.incident_reports.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

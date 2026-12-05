import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Box, Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeInput, RichText, TextInput } from "@/components/Inputs"
import { CategoriesDropdown, ClientsDropdown, DoctorsDropdown, EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { pageChrome } from "@/components/PageChrome"
import { FormBand, FormBandStack } from "@/features"
import { type HTTPVerb } from "@/lib"

type IncidentReportFormRecord = Schema.IncidentReportsFormData | Schema.IncidentReportsEdit

type TIncidentReportFormData = {
	incident_report: IncidentReportFormRecord
}

export interface IncidentReportFormProps {
	to: string
	method?: HTTPVerb
	incident_report: IncidentReportFormRecord
	cancelRoute?: string
}

export function IncidentReportForm({
	method = "post",
	to,
	incident_report,
	cancelRoute,
}: IncidentReportFormProps) {
	const { t } = useTranslation()

	return (
		<Form<TIncidentReportFormData>
			action={ to }
			initialData={ { incident_report } }
			method={ method }
		>
			<FormBandStack>
				<FormBand title={ t("views.incident_reports.show.details") }>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<ClientsDropdown name="incident_report.client_id" required />
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<CategoriesDropdown
								name="incident_report.category_id"
								categoryType="IncidentReport"
								label={ t("views.incident_reports.form.category") }
								required
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<EmployeesDropdown
								name="incident_report.reported_by_id"
								label={ t("views.incident_reports.form.reported_by") }
								valueKey="person_id"
								required
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<EmployeesDropdown
								name="incident_report.reported_to_id"
								label={ t("views.incident_reports.form.reported_to") }
								valueKey="person_id"
								required
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<DoctorsDropdown name="incident_report.doctor_id" />
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<DateTimeInput name="incident_report.occurred_at" label={ t("views.incident_reports.form.occurred_at") } />
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<DateTimeInput name="incident_report.reported_at" label={ t("views.incident_reports.form.reported_at") } />
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<DateTimeInput name="incident_report.agency_notified_at" label={ t("views.incident_reports.form.agency_notified_at") } />
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TextInput name="incident_report.location" label={ t("views.incident_reports.form.location") } />
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<RichText name="incident_report.description" label={ t("views.incident_reports.form.description") } />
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

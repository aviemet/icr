import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeInput, TextInput } from "@/components/Inputs"
import { EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { type HTTPVerb } from "@/lib"

type EmployeeInterviewFormData = {
	employee_interview: Schema.EmployeeInterviewsFormData
}

export interface EmployeeInterviewFormProps {
	to: string
	method?: HTTPVerb
	employee_interview: Schema.EmployeeInterviewsFormData
}

export function EmployeeInterviewForm({ method = "post", to, employee_interview, ...props }: EmployeeInterviewFormProps) {
	const { t } = useTranslation()

	return (
		<Form<EmployeeInterviewFormData>
			action={ to }
			initialData={ { employee_interview } }
			method={ method }
			{ ...props }
		>
			<Grid>
				<Grid.Col>
					<EmployeesDropdown name="employee_interview.employee_id" required />
				</Grid.Col>
				<Grid.Col>
					<DateTimeInput name="employee_interview.scheduled_at" label={ t("views.interviews.form.scheduled_at") } />
				</Grid.Col>
				<Grid.Col>
					<TextInput name="employee_interview.location" label={ t("views.interviews.form.location") } />
				</Grid.Col>
				<Grid.Col>
					<TextInput name="employee_interview.interview_type" label={ t("views.interviews.form.interview_type") } />
				</Grid.Col>
				<Grid.Col>
					<TextInput name="employee_interview.notes" label={ t("views.interviews.form.notes") } />
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ employee_interview.id
							? t("views.interviews.form.update")
							: t("views.interviews.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

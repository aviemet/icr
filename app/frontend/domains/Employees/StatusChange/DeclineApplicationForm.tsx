import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

export interface DeclineApplicationFormProps {
	employee: Schema.EmployeesShow
}

export function DeclineApplicationForm({ employee }: DeclineApplicationFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.statusEmployee(employee.slug) }
			initialData={ {
				employee: {
					event: "decline_application",
				},
			} }
			method="put"
		>
			<Grid>
				<Grid.Col span={ { xxs: 12 } }>
					<Textarea
						name="employee.ineligibility_reason"
						label={ t("views.employees.status.reason") }
						placeholder={ t("views.employees.status.decline_placeholder") }
						required
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>{ t("views.employees.status.transitions.decline_application") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

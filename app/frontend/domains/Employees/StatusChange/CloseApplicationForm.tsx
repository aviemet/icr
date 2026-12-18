import { useTranslation } from "react-i18next"


import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

export interface CloseApplicationFormProps {
	employee: EmployeeShowRecord
}

export function CloseApplicationForm({ employee }: CloseApplicationFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ employeeStatusPath(employee) }
			initialData={ {
				employee: {
					event: "close_application",
					close_reason: "",
				},
			} }
			method="put"
		>
			<Grid>
				<Grid.Col span={ { xxs: 12 } }>
					<Textarea
						name="employee.close_reason"
						label={ t("views.employees.status.reason") }
						placeholder={ t("views.employees.status.close_placeholder") }
						required
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>{ t("views.employees.status.transitions.close_application") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

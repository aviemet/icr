import { useTranslation } from "react-i18next"


import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

export interface ReconsiderFormProps {
	employee: EmployeeShowRecord
}

export function ReconsiderForm({ employee }: ReconsiderFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ employeeStatusPath(employee) }
			initialData={ {
				employee: {
					event: "reconsider",
					eligible_for_hire: true,
				},
			} }
			method="put"
		>
			<Grid>
				<Grid.Col>
					<Submit>{ t("views.employees.status.reconsider_application") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

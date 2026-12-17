import { useTranslation } from "react-i18next"


import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

export interface RejectOfferFormProps {
	employee: EmployeeShowRecord
}

export function RejectOfferForm({ employee }: RejectOfferFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ employeeStatusPath(employee) }
			initialData={ {
				employee: {
					event: "reject_offer",
				},
			} }
			method="put"
		>
			<Grid>
				<Grid.Col>
					<Submit>{ t("views.employees.status.reject_offer") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

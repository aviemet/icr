import { useTranslation } from "react-i18next"


import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateInput } from "@/components/Inputs"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

export interface AcceptOfferFormProps {
	employee: EmployeeShowRecord
}

export function AcceptOfferForm({ employee }: AcceptOfferFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ employeeStatusPath(employee) }
			initialData={ {
				employee: {
					event: "accept_offer",
					active_at: new Date(),
				},
			} }
			method="put"
		>
			<Grid>
				<Grid.Col span={ { xxs: 12 } }>
					<DateInput
						name="employee.active_at"
						label={ t("views.employees.status.start_date") }
						required
						valueFormat="YYYY-MM-DD"
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>{ t("views.employees.status.process_offer.accept") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

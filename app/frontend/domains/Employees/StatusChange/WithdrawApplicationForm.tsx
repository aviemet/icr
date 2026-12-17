import { useTranslation } from "react-i18next"


import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Switch, Textarea } from "@/components/Inputs"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

export interface WithdrawApplicationFormProps {
	employee: EmployeeShowRecord
}

export function WithdrawApplicationForm({ employee }: WithdrawApplicationFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ employeeStatusPath(employee) }
			initialData={ {
				employee: {
					event: "withdraw_application",
					eligible_for_hire: false,
				},
			} }
			method="put"
		>
			<Grid>
				<Grid.Col span={ { xxs: 12 } }>
					<Textarea
						name="employee.ineligibility_reason"
						label={ t("views.employees.status.reason") }
						placeholder={ t("views.employees.status.withdraw_placeholder") }
						required
					/>
				</Grid.Col>

				<Grid.Col span={ { xxs: 12, xs: 4 } }>
					<Switch
						name="employee.eligible_for_hire"
						label={ t("views.employees.status.offboarding.eligible_for_rehire") }
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>{ t("views.employees.status.transitions.withdraw_application") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

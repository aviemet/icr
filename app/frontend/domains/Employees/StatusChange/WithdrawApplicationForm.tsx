import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

export interface WithdrawApplicationFormProps {
	employee: Schema.EmployeesShow
}

export function WithdrawApplicationForm({ employee }: WithdrawApplicationFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.statusEmployee(employee.slug) }
			initialData={ {
				employee: {
					event: "withdraw_application",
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

				<Grid.Col>
					<Submit>{ t("views.employees.status.transitions.withdraw_application") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

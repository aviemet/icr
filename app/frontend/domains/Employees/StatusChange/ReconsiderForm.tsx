import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Routes } from "@/lib"

export interface ReconsiderFormProps {
	employee: Schema.EmployeesShow
}

export function ReconsiderForm({ employee }: ReconsiderFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.statusEmployee(employee.slug) }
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

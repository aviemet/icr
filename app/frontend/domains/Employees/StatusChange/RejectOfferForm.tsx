import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Routes } from "@/lib"

export interface RejectOfferFormProps {
	employee: Schema.EmployeesShow
}

export function RejectOfferForm({ employee }: RejectOfferFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.statusEmployee(employee.slug) }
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

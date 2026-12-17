import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import { Routes } from "@/lib"

import { OfferTermsFields } from "./OfferTermsFields"

export interface MakeOfferFormProps {
	employee: EmployeeShowRecord
}

export function MakeOfferForm({ employee }: MakeOfferFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.employeeOffers(employee.slug) }
			method="post"
			initialData={ {
				offer: {
					job_title_id: employee.desired_job_title_id ?? employee.job_title?.id ?? "",
					rate: employee.desired_compensation ?? "",
					period: employee.desired_compensation_period ?? "hourly",
					proposed_start_on: "",
					employee_number: employee.number ?? "",
					status: "extended",
					commit: "offer",
					notes: "",
				},
			} }
		>
			<Grid>
				<OfferTermsFields />
				<Grid.Col>
					<Submit>{ t("views.employees.status.make_offer") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

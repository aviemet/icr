import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select } from "@/components/Inputs"
import { Routes } from "@/lib"

import { OfferTermsFields } from "./OfferTermsFields"

export interface PromoteFormProps {
	employee: Schema.EmployeesShow
}

const COMMIT_VALUES = ["apply", "offer"] as const

export function PromoteForm({ employee }: PromoteFormProps) {
	const { t } = useTranslation()
	const [commit, setCommit] = useState<"apply" | "offer">("apply")

	return (
		<Form
			action={ Routes.employeeOffers(employee.slug) }
			method="post"
			initialData={ {
				return_to: "status",
				offer: {
					job_title_id: employee.job_title?.id ?? "",
					proposed_start_on: "",
					status: "extended",
					commit: "apply",
					notes: "",
				},
			} }
		>
			<Grid>
				<OfferTermsFields
					jobTitleLabel={ t("views.employees.status.promotion.new_job_title") }
					showEmployeeNumber={ false }
				/>
				<Grid.Col span={ { xxs: 12 } }>
					<Select
						name="offer.commit"
						label={ t("views.employees.status.promotion.commit_label") }
						options={ COMMIT_VALUES.map(value => ({
							value,
							label: t(`views.employees.status.promotion.commit_${value}`),
						})) }
						value={ commit }
						onChange={ value => {
							if(value === "apply" || value === "offer") setCommit(value)
						} }
						required
					/>
				</Grid.Col>
				<Grid.Col>
					<Submit>
						{ commit === "offer"
							? t("views.employees.status.promotion.submit_offer")
							: t("views.employees.status.promotion.submit_apply") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

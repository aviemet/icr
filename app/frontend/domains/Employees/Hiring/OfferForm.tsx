import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { CurrencyInput, DateInput, Select, Textarea, TextInput } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import { Routes } from "@/lib"

import { OFFER_OPEN_STATUS_VALUES, OFFER_PERIOD_VALUES } from "./offerOptions"

export interface OfferFormProps {
	employee: EmployeeShowRecord
}

export function OfferForm({ employee }: OfferFormProps) {
	const { t } = useTranslation()

	const periodOptions = OFFER_PERIOD_VALUES.map(value => ({
		value,
		label: t(`views.employees.periods.${value}`),
	}))

	const statusOptions = OFFER_OPEN_STATUS_VALUES.map(value => ({
		value,
		label: t(`views.employees.show.hiring.offer_statuses.${value}`),
	}))

	return (
		<Form
			action={ Routes.employeeOffers(employee.slug) }
			method="post"
			initialData={ {
				offer: {
					job_title_id: employee.desired_job_title_id ?? "",
					rate: "",
					period: employee.desired_compensation_period ?? "hourly",
					proposed_start_on: "",
					employee_number: "",
					status: "extended",
					notes: "",
				},
			} }
		>
			<Stack gap="sm">
				<JobTitlesDropdown name="offer.job_title_id" required />
				<CurrencyInput name="offer.rate" label={ t("views.employees.show.hiring.fields.rate") } decimalScale={ 2 } required />
				<Select name="offer.period" label={ t("views.employees.show.hiring.fields.period") } options={ periodOptions } />
				<DateInput name="offer.proposed_start_on" label={ t("views.employees.show.hiring.proposed_start") } required />
				<TextInput name="offer.employee_number" label={ t("views.employees.show.hiring.fields.employee_number") } />
				<Select name="offer.status" label={ t("views.employees.show.hiring.fields.status") } options={ statusOptions } />
				<Textarea name="offer.notes" label={ t("views.employees.show.hiring.fields.notes") } minRows={ 2 } />
				<Submit>{ t("views.employees.show.hiring.make_offer") }</Submit>
			</Stack>
		</Form>
	)
}

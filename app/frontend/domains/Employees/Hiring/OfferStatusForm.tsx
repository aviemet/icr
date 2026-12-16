import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select } from "@/components/Inputs"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import { Routes } from "@/lib"

import { OFFER_STATUS_VALUES } from "./offerOptions"

export interface OfferStatusFormProps {
	employee: EmployeeShowRecord
	offer: Schema.EmployeeOffersPersisted
}

export function OfferStatusForm({ employee, offer }: OfferStatusFormProps) {
	const { t } = useTranslation()

	const statusOptions = OFFER_STATUS_VALUES.map(value => ({
		value,
		label: t(`views.employees.show.hiring.offer_statuses.${value}`),
	}))

	return (
		<Form
			action={ Routes.employeeOffer(employee.slug, offer.id) }
			method="put"
			initialData={ { offer: { status: offer.status } } }
		>
			<Group wrap="nowrap" gap="xs" align="flex-end">
				<Select name="offer.status" options={ statusOptions } size="xs" />
				<Submit size="xs">{ t("views.common.actions.update") }</Submit>
			</Group>
		</Form>
	)
}

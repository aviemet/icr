import { useTranslation } from "react-i18next"

import { Alert, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"
import { useAgencyTime, usePageProps } from "@/lib/hooks"

import { PrescriptionFields } from "./PrescriptionFields"
import { prescriptionFormData } from "./prescriptionHelpers"

interface ChangeOrderFormProps {
	clientSlug: string
	prescription: Schema.PrescriptionsPersisted
	pharmacyOptions: Schema.PharmaciesOptions[]
	onSuccess: () => void
}

export function ChangeOrderForm({ clientSlug, prescription, pharmacyOptions, onSuccess }: ChangeOrderFormProps) {
	const { t } = useTranslation()
	const { settings } = usePageProps()
	const agencyTime = useAgencyTime()
	const initialData = {
		...prescriptionFormData(settings, {
			doctorId: prescription.doctor_id,
			prescription,
			startsAt: agencyTime.dayKey(new Date()),
		}),
		discontinued_reason: "",
	}

	return (
		<Form
			action={ Routes.changeOrderClientPrescription(clientSlug, prescription.id) }
			method="post"
			initialData={ initialData }
			onSuccess={ onSuccess }
		>
			<Stack gap="md">
				<Alert color="blue" variant="light">{ t("views.medications.orders.change_order_hint") }</Alert>
				<PrescriptionFields marEnabled pharmacyOptions={ pharmacyOptions } />
				<Textarea
					name="discontinued_reason"
					label={ t("views.medications.orders.change_reason") }
					minRows={ 2 }
					required
				/>
				<Submit>{ t("views.medications.orders.change_order") }</Submit>
			</Stack>
		</Form>
	)
}

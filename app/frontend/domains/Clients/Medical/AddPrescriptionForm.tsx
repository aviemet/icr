import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

import { PrescriptionFields } from "./PrescriptionFields"
import { prescriptionFormData } from "./prescriptionHelpers"

interface AddPrescriptionFormProps {
	clientSlug: string
	defaultDoctorId: string
	marEnabled: boolean
	pharmacyOptions: Schema.PharmaciesOptions[]
}

export function AddPrescriptionForm({ clientSlug, defaultDoctorId, marEnabled, pharmacyOptions }: AddPrescriptionFormProps) {
	const { t } = useTranslation()
	const { settings } = usePageProps()

	return (
		<Form
			action={ Routes.clientPrescriptions(clientSlug) }
			method="post"
			initialData={ prescriptionFormData(settings, { doctorId: defaultDoctorId }) }
		>
			<Stack gap="md">
				<PrescriptionFields marEnabled={ marEnabled } pharmacyOptions={ pharmacyOptions } />
				<Submit>{ t("views.clients.show.medical.add_prescription") }</Submit>
			</Stack>
		</Form>
	)
}

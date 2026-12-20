import { useTranslation } from "react-i18next"

import { Alert, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { StepUpField, WitnessFields, type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"

import { CountLineFields } from "./CountLineFields"
import { type MedPassPrescription } from "./medPass"

interface ShiftCountFormProps {
	clientId: string
	prescriptions: MedPassPrescription[]
	stepUp: StepUpState
	witnessOptions: Schema.EmployeesMember[]
}

export function ShiftCountForm({ clientId, prescriptions, stepUp, witnessOptions }: ShiftCountFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.marCounts() }
			method="post"
			railsAttributes={ false }
			initialData={ {
				client_id: clientId,
				notes: "",
				step_up_password: "",
				witness_id: "",
				witness_password: "",
				lines: Object.fromEntries(prescriptions.map(prescription => [prescription.id, { counted: "", explanation: "" }])),
			} }
		>
			<Stack gap="md">
				<Alert color="blue" variant="light">{ t("views.medications.counts.instructions") }</Alert>
				{ prescriptions.map(prescription => (
					<CountLineFields key={ prescription.id } prescription={ prescription } />
				)) }
				<Textarea name="notes" label={ t("views.medications.counts.notes") } minRows={ 2 } />
				<StepUpField stepUp={ stepUp } />
				<WitnessFields witnessOptions={ witnessOptions } description={ t("views.medications.counts.witness_hint") } />
				<Submit>{ t("views.medications.counts.submit") }</Submit>
			</Stack>
		</Form>
	)
}

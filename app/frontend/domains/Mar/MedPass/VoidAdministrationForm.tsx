import { useTranslation } from "react-i18next"

import { Alert, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { AdministrationSummary, StepUpField, WitnessFields, type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"

interface VoidAdministrationFormProps {
	administration: Schema.MarAdministrationsPersisted
	controlled: boolean
	stepUp: StepUpState
	witnessOptions: Schema.EmployeesMember[]
	onSuccess?: () => void
}

export function VoidAdministrationForm({ administration, controlled, stepUp, witnessOptions, onSuccess }: VoidAdministrationFormProps) {
	const { t } = useTranslation()
	const witnessed = controlled && administration.outcome === "given"

	return (
		<Form
			action={ Routes.voidMarAdministration(administration.id) }
			method="post"
			initialData={ { void_reason: "", step_up_password: "", witness_id: "", witness_password: "" } }
			onSuccess={ onSuccess }
		>
			<Stack gap="md">
				<AdministrationSummary administration={ administration } />
				<Alert color="yellow" variant="light">{ t("views.medications.void.hint") }</Alert>
				<Textarea name="void_reason" label={ t("views.medications.void.reason") } minRows={ 2 } required />
				{ witnessed && <StepUpField stepUp={ stepUp } /> }
				{ witnessed && <WitnessFields witnessOptions={ witnessOptions } description={ t("views.medications.void.witness_hint") } /> }
				<Submit color="red">{ t("views.medications.void.submit") }</Submit>
			</Stack>
		</Form>
	)
}

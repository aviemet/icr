import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { Form, FormConsumer, Submit } from "@/components/Form"
import { Switch, Textarea } from "@/components/Inputs"
import { formatQuantity, StepUpField, WitnessFields, type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"

interface ResolveDiscrepancyFormProps {
	line: Schema.MarCountLinesPersisted
	canAdjust: boolean
	witnessOptions: Schema.EmployeesMember[]
	stepUp: StepUpState
}

export function ResolveDiscrepancyForm({ line, canAdjust, witnessOptions, stepUp }: ResolveDiscrepancyFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.resolveMarCountLine(line.id) }
			method="post"
			initialData={ {
				resolution: "",
				apply_correction: false,
				step_up_password: "",
				witness_id: "",
				witness_password: "",
			} }
		>
			<FormConsumer>
				{ ({ getFormData }) => {
					const correcting = getFormData().apply_correction === true
					return (
						<Stack gap="md">
							<Text size="sm">
								{ t("views.medications.oversight.discrepancy_summary", {
									expected: formatQuantity(line.expected),
									counted: formatQuantity(line.counted),
									difference: formatQuantity(line.discrepancy, true),
								}) }
							</Text>
							{ line.explanation && <Text size="sm" c="dimmed">{ line.explanation }</Text> }
							<Textarea name="resolution" label={ t("views.medications.oversight.resolution") } minRows={ 3 } required />
							{ canAdjust && (
								<Switch
									name="apply_correction"
									label={ t("views.medications.oversight.apply_correction", { difference: formatQuantity(line.discrepancy, true) }) }
									description={ t("views.medications.oversight.apply_correction_hint") }
								/>
							) }
							{ correcting && <StepUpField stepUp={ stepUp } /> }
							{ correcting && <WitnessFields witnessOptions={ witnessOptions } /> }
							<Submit>{ t("views.medications.oversight.resolve") }</Submit>
						</Stack>
					)
				} }
			</FormConsumer>
		</Form>
	)
}

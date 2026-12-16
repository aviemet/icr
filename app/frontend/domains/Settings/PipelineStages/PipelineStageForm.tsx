import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { NumberInput, Switch, TextInput } from "@/components/Inputs"
import { Routes, type HTTPVerb } from "@/lib"

type PipelineStageFormValues = {
	name: string
	position: number
	active: boolean
}

type PipelineStageFormData = {
	pipeline_stage: PipelineStageFormValues
}

interface PipelineStageFormProps {
	pipelineStage?: Schema.EmployeePipelineStagesIndex
	onCancel?: () => void
}

export function PipelineStageForm({ pipelineStage, onCancel }: PipelineStageFormProps) {
	const { t } = useTranslation()
	const slug = pipelineStage?.slug
	const isEdit = pipelineStage !== undefined && slug !== undefined
	const values: PipelineStageFormValues = {
		name: pipelineStage?.name ?? "",
		position: pipelineStage?.position ?? 0,
		active: pipelineStage?.active ?? true,
	}
	const method: HTTPVerb = isEdit ? "patch" : "post"

	return (
		<Form<PipelineStageFormData>
			action={ isEdit ? Routes.settingsPipelineStage(slug) : Routes.settingsPipelineStages() }
			method={ method }
			initialData={ { pipeline_stage: values } }
			railsAttributes={ false }
			onSuccess={ onCancel }
		>
			<Stack>
				<TextInput
					name="pipeline_stage.name"
					label={ t("views.settings.pipeline_stages.column_name") }
					defaultValue={ values.name }
					required
				/>
				<NumberInput
					name="pipeline_stage.position"
					label={ t("views.settings.pipeline_stages.column_position") }
					defaultValue={ values.position }
					min={ 0 }
				/>
				<Switch
					name="pipeline_stage.active"
					label={ t("views.settings.pipeline_stages.column_active") }
					defaultChecked={ values.active }
				/>
				<Group>
					<Submit>
						{ isEdit
							? t("views.settings.pipeline_stages.save")
							: t("views.settings.pipeline_stages.create") }
					</Submit>
					{ onCancel && (
						<Button variant="subtle" onClick={ onCancel }>
							{ t("views.settings.pipeline_stages.cancel") }
						</Button>
					) }
				</Group>
			</Stack>
		</Form>
	)
}

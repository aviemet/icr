import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select } from "@/components/Inputs"
import { FormBand } from "@/features"
import { Routes } from "@/lib"

interface PipelineProgressPanelProps {
	employee: Schema.EmployeesApplicantShow
	pipelineStageOptions: Schema.EmployeePipelineStagesOptions[]
	pipelineOwnerOptions: Schema.EmployeesOptions[]
	canUpdate: boolean
}

export function PipelineProgressPanel({
	employee,
	pipelineStageOptions,
	pipelineOwnerOptions,
	canUpdate,
}: PipelineProgressPanelProps) {
	const { t } = useTranslation()

	if(!canUpdate) return null

	return (
		<FormBand title={ t("views.applicants.show.pipeline.title") }>
			<Form
				action={ Routes.employee(employee.slug) }
				method="put"
				initialData={ {
					tab: "overview",
					employee: {
						pipeline_stage_id: employee.pipeline_stage_id ?? "",
						pipeline_owner_id: employee.pipeline_owner_id ?? "",
					},
				} }
			>
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<Select
							name="employee.pipeline_stage_id"
							label={ t("views.applicants.show.pipeline.stage") }
							options={ pipelineStageOptions.map(stage => ({
								value: stage.id,
								label: stage.name,
							})) }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<Select
							name="employee.pipeline_owner_id"
							label={ t("views.applicants.show.pipeline.owner") }
							options={ pipelineOwnerOptions.map(owner => ({
								value: owner.id,
								label: owner.person?.name ?? owner.name ?? owner.id,
							})) }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } } style={ { display: "flex", alignItems: "flex-end" } }>
						<Submit>{ t("views.applicants.show.pipeline.save") }</Submit>
					</Grid.Col>
				</Grid>
			</Form>
		</FormBand>
	)
}

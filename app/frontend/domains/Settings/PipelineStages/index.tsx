import { useTranslation } from "react-i18next"

import { Button, Modal } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"

import { PipelineStageFormModalBody } from "./PipelineStageFormModalBody"
import { PipelineStagesTable } from "./PipelineStagesTable"

interface PipelineStagesProps {
	pipelineStages: Schema.EmployeePipelineStagesIndex[]
}

export function PipelineStages({ pipelineStages }: PipelineStagesProps) {
	const { t } = useTranslation()

	return (
		<FormBand
			title={ t("views.settings.pipeline_stages.title") }
			description={ t("views.settings.pipeline_stages.description") }
			actions={ (
				<Modal
					title={ t("views.settings.pipeline_stages.form_title_create") }
					trigger={ (
						<Button size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> }>
							{ t("views.settings.pipeline_stages.add") }
						</Button>
					) }
				>
					<PipelineStageFormModalBody />
				</Modal>
			) }
		>
			<PipelineStagesTable pipelineStages={ pipelineStages } />
		</FormBand>
	)
}

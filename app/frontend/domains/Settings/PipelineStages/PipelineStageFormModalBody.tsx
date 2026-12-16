import { useModalContext } from "@/components/Modal"

import { PipelineStageForm } from "./PipelineStageForm"

interface PipelineStageFormModalBodyProps {
	pipelineStage?: Schema.EmployeePipelineStagesIndex
}

export function PipelineStageFormModalBody({ pipelineStage }: PipelineStageFormModalBodyProps) {
	const { close, opened } = useModalContext()

	if(!opened) return null

	return (
		<PipelineStageForm
			key={ pipelineStage?.slug ?? "create" }
			pipelineStage={ pipelineStage }
			onCancel={ close }
		/>
	)
}

import { useModalContext } from "@/components/Modal"

import { type ServiceTypeOption } from "./criterionUtils"
import { ExemptionForm, toFormValues } from "./ExemptionForm"

interface ExemptionFormModalBodyProps {
	exemption?: Schema.OvertimeExemption
	serviceTypeOptions: ServiceTypeOption[]
}

export function ExemptionFormModalBody({
	exemption,
	serviceTypeOptions,
}: ExemptionFormModalBodyProps) {
	const { close, opened } = useModalContext()

	if(!opened) return null

	return (
		<ExemptionForm
			key={ exemption?.id ?? "create" }
			exemption={ exemption }
			initialValue={ exemption ? toFormValues(exemption) : undefined }
			serviceTypeOptions={ serviceTypeOptions }
			onCancel={ close }
		/>
	)
}

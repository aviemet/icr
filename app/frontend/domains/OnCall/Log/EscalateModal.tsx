import { useTranslation } from "react-i18next"

import { Button, Modal } from "@/components"

import { EscalateForm, type ReportedToEmployeeOption } from "./EscalateForm"

interface EscalateModalProps {
	logEntry: Schema.OnCallLogEntry
	reportedToEmployeeOptions: ReportedToEmployeeOption[]
}

export function EscalateModal({ logEntry, reportedToEmployeeOptions }: EscalateModalProps) {
	const { t } = useTranslation()

	return (
		<Modal
			title={ t("views.on_call.log.escalate.title") }
			trigger={ (
				<Button variant="light" color="red">
					{ t("views.on_call.log.escalate.button") }
				</Button>
			) }
		>
			<EscalateForm
				logEntry={ logEntry }
				reportedToEmployeeOptions={ reportedToEmployeeOptions }
			/>
		</Modal>
	)
}

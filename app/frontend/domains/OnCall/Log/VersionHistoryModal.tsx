import { useTranslation } from "react-i18next"

import { Button, Modal } from "@/components"

import { type OnCallLogVersion, VersionHistoryList } from "./VersionHistoryList"

interface VersionHistoryModalProps {
	history: OnCallLogVersion[]
}

export function VersionHistoryModal({ history }: VersionHistoryModalProps) {
	const { t } = useTranslation()

	return (
		<Modal
			title={ t("views.on_call.log.history.title") }
			trigger={ (
				<Button variant="subtle">
					{ t("views.on_call.log.history.view") }
				</Button>
			) }
		>
			<VersionHistoryList history={ history } />
		</Modal>
	)
}

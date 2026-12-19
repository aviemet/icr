import { useTranslation } from "react-i18next"

import { FormBand, FormBandStack } from "@/features"

import { RequestForm, type RequestFormEmployee } from "./RequestForm"

export interface TimeOffNewBoardProps {
	recordLeave: boolean
	managedEmployees: RequestFormEmployee[]
	canCreateForOthers: boolean
	selectedEmployeeId?: string
}

export function TimeOffNewBoard({
	recordLeave,
	managedEmployees,
	canCreateForOthers,
	selectedEmployeeId,
}: TimeOffNewBoardProps) {
	const { t } = useTranslation()
	const showRecord = recordLeave && canCreateForOthers

	return (
		<FormBandStack>
			<FormBand
				title={ showRecord
					? t("views.time_off.index.record_title")
					: t("views.time_off.index.request_title") }
				description={ showRecord
					? t("views.time_off.index.record_cta_hint")
					: t("views.time_off.index.request_cta_hint") }
			>
				<RequestForm
					managedEmployees={ managedEmployees }
					recordLeave={ showRecord }
					canCreateForOthers={ canCreateForOthers }
					selectedEmployeeId={ selectedEmployeeId }
				/>
			</FormBand>
		</FormBandStack>
	)
}

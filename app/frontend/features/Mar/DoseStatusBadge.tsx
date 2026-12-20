import { useTranslation } from "react-i18next"

import { StatusBadge } from "@/features/RecordShow/StatusBadge"

import { DOSE_STATUS_COLORS, type DoseStatus } from "./doseStatus"

interface DoseStatusBadgeProps {
	status: DoseStatus
	overdue?: boolean
}

export function DoseStatusBadge({ status, overdue = false }: DoseStatusBadgeProps) {
	const { t } = useTranslation()

	if(overdue) {
		return <StatusBadge status="overdue" colors={ { overdue: "red" } } label={ t("views.medications.dose_status.overdue") } />
	}

	return (
		<StatusBadge
			status={ status }
			colors={ DOSE_STATUS_COLORS }
			label={ t(`views.medications.dose_status.${status}`) }
		/>
	)
}

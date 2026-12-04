import { useTranslation } from "react-i18next"

import { StatusBadge } from "@/features"

import { REPORT_RUN_STATUS_COLORS } from "./reportRuns"

interface ReportRunStatusBadgeProps {
	status: string
}

export function ReportRunStatusBadge({ status }: ReportRunStatusBadgeProps) {
	const { t } = useTranslation()

	return (
		<StatusBadge
			status={ status }
			colors={ REPORT_RUN_STATUS_COLORS }
			label={ t(`views.reports.runs.statuses.${status}`) }
		/>
	)
}

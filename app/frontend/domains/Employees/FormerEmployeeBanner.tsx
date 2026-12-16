import { useTranslation } from "react-i18next"

import { Box, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { WarningTriangleIcon } from "@/components/Icons"
import { MetricTile } from "@/features"

export interface FormerEmployeeBannerProps {
	status: string
	inactiveAt?: string | Date | null
	terminationReason?: string | null
}

export function FormerEmployeeBanner({
	status,
	inactiveAt,
	terminationReason,
}: FormerEmployeeBannerProps) {
	const { t } = useTranslation()
	if(status !== "terminated") return null

	return (
		<MetricTile
			title={ t("views.employees.former_employee.title") }
			tone="alert"
			icon={ <WarningTriangleIcon size={ 16 } /> }
		>
			<Box style={ { display: "flex", flexDirection: "column", gap: 4 } }>
				{ inactiveAt && (
					<Text size="sm">
						{ t("views.employees.former_employee.ended_on") }{ " " }
						<DateTimeFormatter>{ inactiveAt }</DateTimeFormatter>
					</Text>
				) }
				{ terminationReason?.trim() && (
					<Text size="sm">
						{ t("views.employees.former_employee.reason", { reason: terminationReason }) }
					</Text>
				) }
			</Box>
		</MetricTile>
	)
}

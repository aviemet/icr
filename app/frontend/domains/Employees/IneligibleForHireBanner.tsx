import { useTranslation } from "react-i18next"

import { Box, Text } from "@/components"
import { WarningTriangleIcon } from "@/components/Icons"
import { MetricTile } from "@/features"

export interface IneligibleForHireBannerProps {
	eligibleForHire: boolean
	reason?: string | null
}

export function IneligibleForHireBanner({ eligibleForHire, reason }: IneligibleForHireBannerProps) {
	const { t } = useTranslation()
	if(eligibleForHire) return null

	return (
		<MetricTile
			title={ t("views.employees.ineligible_for_hire.title") }
			tone="alert"
			icon={ <WarningTriangleIcon size={ 16 } /> }
		>
			<Box>
				<Text size="sm">
					{ reason?.trim()
						? t("views.employees.ineligible_for_hire.with_reason", { reason })
						: t("views.employees.ineligible_for_hire.body") }
				</Text>
			</Box>
		</MetricTile>
	)
}

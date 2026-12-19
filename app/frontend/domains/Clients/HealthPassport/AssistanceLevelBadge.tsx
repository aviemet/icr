import { useTranslation } from "react-i18next"

import { Badge } from "@/components"
import { type HealthPassportAssistanceLevel } from "@/types/HealthPassportAssistanceLevel"

const LEVEL_COLORS: Record<HealthPassportAssistanceLevel, string> = {
	independent: "green",
	supervision: "teal",
	some_assistance: "yellow",
	extensive_assistance: "orange",
	total_assistance: "red",
}

interface AssistanceLevelBadgeProps {
	level?: HealthPassportAssistanceLevel
}

export function AssistanceLevelBadge({ level }: AssistanceLevelBadgeProps) {
	const { t } = useTranslation()
	if(!level) return null

	return (
		<Badge variant="light" color={ LEVEL_COLORS[level] }>
			{ t(`views.clients.show.health_passport.levels.${level}`) }
		</Badge>
	)
}

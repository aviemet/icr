import { useTranslation } from "react-i18next"

import { Badge, Group } from "@/components"
import { CollectionPanel } from "@/features"

interface ReportColumnsPanelProps {
	columnLabels: string[]
}

export function ReportColumnsPanel({ columnLabels }: ReportColumnsPanelProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel title={ t("views.reports.show.columns") } count={ columnLabels.length }>
			{ columnLabels.length > 0 && (
				<Group gap="xs">
					{ columnLabels.map(label => (
						<Badge key={ label } variant="default" size="sm" tt="none">{ label }</Badge>
					)) }
				</Group>
			) }
		</CollectionPanel>
	)
}

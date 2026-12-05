import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { MetricLine, MetricTile } from "@/features"

export interface OnCallLogVersion {
	id: string
	event: string
	created_at: string
	editor_name: string | null
	changed_fields: string[]
}

interface VersionHistoryListProps {
	history: OnCallLogVersion[]
}

export function VersionHistoryList({ history }: VersionHistoryListProps) {
	const { t } = useTranslation()

	return (
		<MetricTile title={ t("views.on_call.log.history.title") }>
			{ history.length === 0 && (
				<Text size="sm" c="dimmed">{ t("views.on_call.log.history.empty") }</Text>
			) }
			{ history.map(version => (
				<MetricLine
					key={ version.id }
					label={ version.editor_name ?? t("views.on_call.log.history.unknown_editor") }
					value={ (
						<>
							<DateTimeFormatter>{ version.created_at }</DateTimeFormatter>
							{ version.changed_fields.length > 0 && ` (${version.changed_fields.join(", ")})` }
						</>
					) }
				/>
			)) }
		</MetricTile>
	)
}

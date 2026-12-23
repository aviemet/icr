import { useTranslation } from "react-i18next"

import { Box, Text } from "@/components"
import { CountsPanel, type OversightCountsSummary } from "@/domains/Mar/Oversight/CountsPanel"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"

import { IncidentsPanel } from "./IncidentsPanel"
import { OnCallPanel } from "./OnCallPanel"

export interface OperationsOverviewProps {
	incidents: Schema.OperationsOverviewIncidents | null
	on_call: Schema.OperationsOverviewOnCall | null
	medications: OversightCountsSummary | null
}

export function Overview({ incidents, on_call, medications }: OperationsOverviewProps) {
	const { t } = useTranslation()

	if(!incidents && !on_call && !medications) {
		return <Text c="dimmed">{ t("views.operations.overview.empty") }</Text>
	}

	return (
		<Box className={ boardPrimitives.board }>
			<Box className={ boardPrimitives.tileRow }>
				{ incidents && <IncidentsPanel incidents={ incidents } /> }
				{ on_call && <OnCallPanel onCall={ on_call } /> }
			</Box>
			{ medications && <CountsPanel medications={ medications } /> }
		</Box>
	)
}

import { useTranslation } from "react-i18next"

import { Box, Text } from "@/components"
import { CountsPanel, type OversightCountsSummary } from "@/domains/Mar/Oversight/CountsPanel"

import { IncidentsPanel } from "./IncidentsPanel"
import { OnCallPanel } from "./OnCallPanel"
import * as classes from "./Overview.css"

export interface OperationsOverviewProps {
	incidents: Schema.OperationsOverviewIncidents | null
	on_call: Schema.OperationsOverviewOnCall | null
	medications: OversightCountsSummary | null
}

export function Overview({ incidents, on_call, medications }: OperationsOverviewProps) {
	const { t } = useTranslation()

	const shortPanels = [
		incidents && <IncidentsPanel key="incidents" incidents={ incidents } />,
		on_call && <OnCallPanel key="on_call" onCall={ on_call } />,
	].filter(Boolean)

	if(medications && shortPanels.length > 0) {
		return (
			<Box className={ classes.board }>
				<Box className={ classes.stack }>{ shortPanels }</Box>
				<CountsPanel medications={ medications } />
			</Box>
		)
	}

	if(medications) {
		return (
			<Box className={ classes.single }>
				<CountsPanel medications={ medications } />
			</Box>
		)
	}

	if(shortPanels.length === 2) {
		return <Box className={ classes.board }>{ shortPanels }</Box>
	}

	if(shortPanels.length === 1) {
		return <Box className={ classes.single }>{ shortPanels }</Box>
	}

	return <Text c="dimmed">{ t("views.operations.overview.empty") }</Text>
}

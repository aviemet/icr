import { useTranslation } from "react-i18next"

import { Box, Link, Section, Title } from "@/components"
import * as board from "@/features/RecordShow/BoardPrimitives.css"
import { Routes } from "@/lib"

import { RecentRunsPanel } from "./RecentRunsPanel"
import * as layout from "./ReportBoardLayout.css"
import { ReportCatalog } from "./ReportCatalog"

export interface ReportsHomeBoardProps {
	report_definitions: Schema.ReportDefinitionsIndex[]
	recent_runs: Schema.ReportRequestsIndex[]
}

export function ReportsHomeBoard({ report_definitions, recent_runs }: ReportsHomeBoardProps) {
	const { t } = useTranslation()

	return (
		<Box className={ board.viewport }>
			<Box className={ board.board }>
				<Section variant="panel" className={ board.chrome }>
					<Box className={ board.identity }>
						<Title order={ 2 }>{ t("views.reports.index.title") }</Title>
						<span className={ board.subtitle }>{ t("views.reports.index.subtitle") }</span>
					</Box>
					<Link as="button" href={ Routes.reportHistory() } buttonProps={ { variant: "default" } }>
						{ t("views.reports.index.view_history") }
					</Link>
				</Section>

				<Box className={ layout.layout }>
					<ReportCatalog reports={ report_definitions } />
					<Box className={ layout.aside }>
						<RecentRunsPanel runs={ recent_runs } title={ t("views.reports.runs.title") } />
						<span className={ board.subtitle }>{ t("views.reports.index.retention") }</span>
					</Box>
				</Box>
			</Box>
		</Box>
	)
}

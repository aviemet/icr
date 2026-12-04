import { useTranslation } from "react-i18next"

import { Badge, Box, Group, Section, Title } from "@/components"
import { pageChrome } from "@/components/PageChrome"
import * as board from "@/features/RecordShow/BoardPrimitives.css"

import { RecentRunsPanel } from "./RecentRunsPanel"
import * as layout from "./ReportBoardLayout.css"
import { REPORT_CATEGORY_ICONS } from "./reportCategories"
import { ReportColumnsPanel } from "./ReportColumnsPanel"
import { ReportFilterForm } from "./ReportFilterForm"

export interface ReportRunBoardProps {
	report_definition: Schema.ReportDefinitionsShow
	recent_runs: Schema.ReportRequestsIndex[]
}

export function ReportRunBoard({ report_definition, recent_runs }: ReportRunBoardProps) {
	const { t } = useTranslation()
	const CategoryIcon = REPORT_CATEGORY_ICONS[report_definition.category]

	return (
		<Box className={ board.viewport }>
			<Box className={ board.board }>
				<Section variant="panel" className={ board.chrome }>
					<Box className={ board.identity }>
						<Group gap="sm" align="center" wrap="nowrap">
							<span className={ pageChrome.iconBadge }><CategoryIcon /></span>
							<Title order={ 2 }>{ report_definition.name }</Title>
						</Group>
						<span className={ board.subtitle }>{ report_definition.description }</span>
						{ report_definition.phi && (
							<span className={ board.subtitle }>{ t("views.reports.show.phi_notice") }</span>
						) }
					</Box>
					<Group gap="xs">
						<Badge variant="light">{ t(`views.reports.categories.${report_definition.category}`) }</Badge>
						{ report_definition.phi && <Badge color="orange" variant="light">{ t("views.reports.card.phi") }</Badge> }
					</Group>
				</Section>

				<Box className={ layout.layout }>
					<Box className={ board.board }>
						<ReportFilterForm report={ report_definition } />
						{ report_definition.tabular && <ReportColumnsPanel columnLabels={ report_definition.column_labels } /> }
					</Box>
					<Box className={ layout.aside }>
						<RecentRunsPanel
							runs={ recent_runs }
							title={ t("views.reports.show.recent_runs") }
							showReportName={ false }
						/>
					</Box>
				</Box>
			</Box>
		</Box>
	)
}

import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { ReportRunBoard, type ReportRunBoardProps } from "@/domains/Reports"
import { Routes } from "@/lib"

export default function ReportsShow({ report_definition, recent_runs }: ReportRunBoardProps) {
	const { t } = useTranslation()

	return (
		<Page
			title={ report_definition.name }
			breadcrumbs={ [
				{ title: t("views.reports.index.title"), href: Routes.reportDefinitions() },
				{ title: report_definition.name, href: Routes.reportDefinition(report_definition.slug) },
			] }
		>
			<ReportRunBoard
				key={ report_definition.id }
				report_definition={ report_definition }
				recent_runs={ recent_runs }
			/>
		</Page>
	)
}

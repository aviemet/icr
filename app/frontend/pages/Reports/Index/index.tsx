import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { ReportsHomeBoard, type ReportsHomeBoardProps } from "@/domains/Reports"
import { Routes } from "@/lib"

export default function ReportsIndex({ report_definitions, recent_runs }: ReportsHomeBoardProps) {
	const { t } = useTranslation()

	return (
		<Page
			title={ t("views.reports.index.title") }
			breadcrumbs={ [{ title: t("views.reports.index.title"), href: Routes.reportDefinitions() }] }
		>
			<ReportsHomeBoard report_definitions={ report_definitions } recent_runs={ recent_runs } />
		</Page>
	)
}

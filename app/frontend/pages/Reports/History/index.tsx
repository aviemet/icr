import { useTranslation } from "react-i18next"

import { HistoryTable } from "@/domains/Reports"
import { IndexPageTemplate } from "@/features"
import { Routes } from "@/lib"

interface ReportsHistoryProps {
	report_requests: Schema.ReportRequestsIndex[]
	pagination: Schema.Pagination
}

export default function ReportsHistory({ report_requests, pagination }: ReportsHistoryProps) {
	const { t } = useTranslation()

	return (
		<IndexPageTemplate
			title={ t("views.reports.history.title") }
			model="report_requests"
			pagination={ pagination }
			search={ false }
			breadcrumbs={ [
				{ title: t("views.reports.index.title"), href: Routes.reportDefinitions() },
				{ title: t("views.reports.history.title"), href: Routes.reportHistory() },
			] }
		>
			<HistoryTable records={ report_requests } model="report_requests" />
		</IndexPageTemplate>
	)
}

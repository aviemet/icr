import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { DashboardBoard } from "@/domains/Dashboard"
import { type OversightCountsSummary } from "@/domains/Mar/Oversight/CountsPanel"

interface DashboardPageProps {
	dashboard: Schema.DashboardStats
	medications?: OversightCountsSummary | null
}

export default function Dashboard({ dashboard, medications }: DashboardPageProps) {
	const { t } = useTranslation()

	return (
		<Page title={ t("views.dashboard.title") }>
			<DashboardBoard dashboard={ dashboard } medications={ medications } />
		</Page>
	)
}

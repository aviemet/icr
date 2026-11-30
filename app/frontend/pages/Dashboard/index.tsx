import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { DashboardBoard } from "@/domains/Dashboard"

interface DashboardPageProps {
	dashboard: Schema.DashboardStats
}

export default function Dashboard({ dashboard }: DashboardPageProps) {
	const { t } = useTranslation()

	return (
		<Page title={ t("views.dashboard.title") }>
			<DashboardBoard dashboard={ dashboard } />
		</Page>
	)
}

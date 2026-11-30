import { useTranslation } from "react-i18next"

import { ScheduleTable } from "@/domains/Schedules/Table"
import { IndexPageTemplate } from "@/features"
import { Routes } from "@/lib"

interface ScheduleIndexProps {
	clients: Schema.ClientsIndex[]
	pagination: Schema.Pagination
}

const Index = ({ clients, pagination }: ScheduleIndexProps) => {
	const { t } = useTranslation()

	return (
		<IndexPageTemplate
			title={ t("views.clients.index.title") }
			model="clients"
			pagination={ pagination }
			deleteRoute={ Routes.clients() }
		>
			<ScheduleTable records={ clients } model="clients" />
		</IndexPageTemplate>
	)
}

export default Index

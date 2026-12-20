import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { NewIcon } from "@/components/Icons"
import { LogCurrentPanel } from "@/domains/OnCall/Log/LogCurrentPanel"
import { LogEntriesTable } from "@/domains/OnCall/Log/LogEntriesTable"
import { IndexPageTemplate } from "@/features"
import { Routes, withLayout } from "@/lib"

interface OnCallLogIndexProps {
	log_entries: Schema.OnCallLogEntryList[]
	pagination: Schema.Pagination
	current: Schema.DashboardStatsOnCall | null
	label: string
}

const OnCallLogIndex = ({ log_entries, pagination, current, label }: OnCallLogIndexProps) => {
	const { t } = useTranslation()

	return (
		<IndexPageTemplate
			title={ t("views.on_call.log.index.title") }
			model="on_call_log_entries"
			pagination={ pagination }
			dense
			actions={ [
				{
					label: t("views.on_call.log.index.new_entry"),
					href: Routes.newOnCallLogEntry(),
					icon: <NewIcon />,
				},
			] }
		>
			<Stack gap="md" mb="md">
				<LogCurrentPanel current={ current } label={ label } />
			</Stack>
			<LogEntriesTable records={ log_entries } model="on_call_log_entries" serverFiltered />
		</IndexPageTemplate>
	)
}

export default withLayout(OnCallLogIndex, "operations")

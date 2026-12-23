import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { LogEntriesTable } from "@/domains/OnCall/Log/LogEntriesTable"
import { OnCallBanner } from "@/domains/OnCall/OnCallBanner"
import { IndexPageTemplate } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface OnCallLogIndexProps {
	log_entries: Schema.OnCallLogEntryList[]
	pagination: Schema.Pagination
	current: Schema.DashboardStatsOnCall | null
	label: string
}

const OnCallLogIndex = ({ log_entries, pagination, current, label }: OnCallLogIndexProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.on_call.log.index.title")

	return (
		<IndexPageTemplate
			title={ title }
			breadcrumbs={ [operationsCrumb, { title, href: Routes.onCallLogEntries() }] }
			model="on_call_log_entries"
			pagination={ pagination }
			dense
			aboveTable={ <OnCallBanner current={ current } label={ label } /> }
			actions={ [
				{
					label: t("views.on_call.log.index.new_entry"),
					href: Routes.newOnCallLogEntry(),
					icon: <NewIcon />,
				},
			] }
		>
			<LogEntriesTable records={ log_entries } model="on_call_log_entries" serverFiltered />
		</IndexPageTemplate>
	)
}

export default withLayout(OnCallLogIndex, "operations")

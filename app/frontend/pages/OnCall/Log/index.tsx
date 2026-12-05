import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { LogEntriesTable } from "@/domains/OnCall/Log/LogEntriesTable"
import { IndexPageTemplate } from "@/features"
import { Routes } from "@/lib"

interface OnCallLogIndexProps {
	log_entries: Schema.OnCallLogEntryList[]
	pagination: Schema.Pagination
}

const OnCallLogIndex = ({ log_entries, pagination }: OnCallLogIndexProps) => {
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
			<LogEntriesTable records={ log_entries } model="on_call_log_entries" serverFiltered />
		</IndexPageTemplate>
	)
}

export default OnCallLogIndex

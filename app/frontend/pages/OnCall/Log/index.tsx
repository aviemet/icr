import { useTranslation } from "react-i18next"

import { LogEntriesTable } from "@/domains/OnCall/Log/LogEntriesTable"
import { LogEntryForm } from "@/domains/OnCall/Log/LogEntryForm"
import { FormBand, IndexPageTemplate } from "@/features"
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
		>
			<FormBand
				title={ t("views.on_call.log.index.new_entry") }
				description={ t("views.on_call.log.index.new_entry_description") }
			>
				<LogEntryForm to={ Routes.onCallLogEntries() } method="post" />
			</FormBand>
			<LogEntriesTable records={ log_entries } />
		</IndexPageTemplate>
	)
}

export default OnCallLogIndex

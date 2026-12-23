import { useTranslation } from "react-i18next"

import { type CallerEmployeeGroup } from "@/domains/OnCall/Log/CallerFields"
import { type LogEntryClientOption } from "@/domains/OnCall/Log/ClientFacilitatorField"
import { LogEntryForm } from "@/domains/OnCall/Log/LogEntryForm"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface OnCallLogEditProps {
	log_entry: Schema.OnCallLogEntry
	caller_employee_groups: CallerEmployeeGroup[]
	client_options: LogEntryClientOption[]
}

const OnCallLogEdit = ({
	log_entry,
	caller_employee_groups = [],
	client_options = [],
}: OnCallLogEditProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.on_call.log.edit.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.on_call.log.edit.description") }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.on_call.log.index.title"), href: Routes.onCallLogEntries() },
				{ title: t("views.on_call.log.show.title"), href: Routes.onCallLogEntry(log_entry.id) },
				{ title: t("views.on_call.log.edit.breadcrumb") },
			] }
		>
			<LogEntryForm
				to={ Routes.onCallLogEntry(log_entry.id) }
				method="patch"
				logEntry={ log_entry }
				callerEmployeeGroups={ caller_employee_groups }
				clientOptions={ client_options }
			/>
		</RecordFormPage>
	)
}

export default withLayout(OnCallLogEdit, "operations")

import { useTranslation } from "react-i18next"

import { type CallerEmployeeGroup } from "@/domains/OnCall/Log/CallerFields"
import { type LogEntryClientOption } from "@/domains/OnCall/Log/ClientFacilitatorField"
import { LogEntryForm } from "@/domains/OnCall/Log/LogEntryForm"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface OnCallLogNewProps {
	caller_employee_groups: CallerEmployeeGroup[]
	client_options: LogEntryClientOption[]
}

const OnCallLogNew = ({
	caller_employee_groups = [],
	client_options = [],
}: OnCallLogNewProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.on_call.log.new.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.on_call.log.new.description") }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.on_call.log.index.title"), href: Routes.onCallLogEntries() },
				{ title: t("views.on_call.log.new.breadcrumb") },
			] }
		>
			<LogEntryForm
				to={ Routes.onCallLogEntries() }
				method="post"
				callerEmployeeGroups={ caller_employee_groups }
				clientOptions={ client_options }
			/>
		</RecordFormPage>
	)
}

export default withLayout(OnCallLogNew, "operations")

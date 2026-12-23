import { useTranslation } from "react-i18next"

import { type CallerEmployeeGroup } from "@/domains/OnCall/Log/CallerFields"
import { LogEntryForm } from "@/domains/OnCall/Log/LogEntryForm"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface OnCallLogNewProps {
	caller_employee_groups: CallerEmployeeGroup[]
}

const OnCallLogNew = ({ caller_employee_groups = [] }: OnCallLogNewProps) => {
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
			/>
		</RecordFormPage>
	)
}

export default withLayout(OnCallLogNew, "operations")

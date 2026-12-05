import { useTranslation } from "react-i18next"

import { type CallerEmployeeGroup } from "@/domains/OnCall/Log/CallerFields"
import { LogEntryForm } from "@/domains/OnCall/Log/LogEntryForm"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface OnCallLogNewProps {
	caller_employee_groups: CallerEmployeeGroup[]
}

const OnCallLogNew = ({ caller_employee_groups = [] }: OnCallLogNewProps) => {
	const { t } = useTranslation()
	const title = t("views.on_call.log.new.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.on_call.log.new.description") }
			breadcrumbs={ [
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

export default OnCallLogNew

import { useTranslation } from "react-i18next"

import { Badge, Group, Link } from "@/components"
import { EditButton } from "@/components/Button"
import { type ReportedToEmployeeOption } from "@/domains/OnCall/Log/EscalateForm"
import { EscalateModal } from "@/domains/OnCall/Log/EscalateModal"
import { LogEntryShowDetails } from "@/domains/OnCall/Log/LogEntryShowDetails"
import { type OnCallLogVersion } from "@/domains/OnCall/Log/VersionHistoryList"
import { VersionHistoryModal } from "@/domains/OnCall/Log/VersionHistoryModal"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface OnCallLogShowProps {
	log_entry: Schema.OnCallLogEntry
	history: OnCallLogVersion[]
	reported_to_employee_options: ReportedToEmployeeOption[]
	can_update: boolean
	can_escalate: boolean
}

const OnCallLogShow = ({
	log_entry,
	history,
	reported_to_employee_options = [],
	can_update = false,
	can_escalate = false,
}: OnCallLogShowProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.on_call.log.show.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.on_call.log.show.description") }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.on_call.log.index.title"), href: Routes.onCallLogEntries() },
				{ title },
			] }
			actions={ (
				<Group gap="xs">
					{ log_entry.incident_report_id && (
						<Link href={ Routes.incidentReport(log_entry.incident_report_id) }>
							<Badge variant="light" color="red">{ t("views.on_call.log.escalated") }</Badge>
						</Link>
					) }
					{ can_update && (
						<EditButton
							href={ Routes.editOnCallLogEntry(log_entry.id) }
							label={ title }
						/>
					) }
					{ can_escalate && !log_entry.incident_report_id && (
						<EscalateModal
							logEntry={ log_entry }
							reportedToEmployeeOptions={ reported_to_employee_options }
						/>
					) }
					<VersionHistoryModal history={ history } />
				</Group>
			) }
		>
			<LogEntryShowDetails logEntry={ log_entry } />
		</RecordFormPage>
	)
}

export default withLayout(OnCallLogShow, "operations")

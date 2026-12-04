import { useTranslation } from "react-i18next"

import { Badge, Group, Link, Page, Stack, Title } from "@/components"
import { EscalateForm } from "@/domains/OnCall/Log/EscalateForm"
import { LogEntryForm } from "@/domains/OnCall/Log/LogEntryForm"
import { type OnCallLogVersion } from "@/domains/OnCall/Log/types"
import { VersionHistoryList } from "@/domains/OnCall/Log/VersionHistoryList"
import { FormBand } from "@/features"
import { Routes } from "@/lib"

interface OnCallLogShowProps {
	log_entry: Schema.OnCallLogEntry
	history: OnCallLogVersion[]
}

const OnCallLogShow = ({ log_entry, history }: OnCallLogShowProps) => {
	const { t } = useTranslation()
	const title = t("views.on_call.log.show.title")

	return (
		<Page
			title={ title }
			breadcrumbs={ [
				{ title: t("views.on_call.log.index.title"), href: Routes.onCallLogEntries() },
				{ title },
			] }
		>
			<Stack gap="lg">
				<Group justify="space-between" align="center">
					<Title order={ 2 }>{ title }</Title>
					{ log_entry.incident_report_id && (
						<Link href={ Routes.incidentReport(log_entry.incident_report_id) }>
							<Badge variant="light" color="red">{ t("views.on_call.log.escalated") }</Badge>
						</Link>
					) }
				</Group>

				<FormBand
					title={ t("views.on_call.log.show.entry_band_title") }
					description={ t("views.on_call.log.show.entry_band_description") }
				>
					<LogEntryForm
						to={ Routes.onCallLogEntry(log_entry.id) }
						method="patch"
						logEntry={ log_entry }
					/>
				</FormBand>

				{ !log_entry.incident_report_id && (
					<FormBand
						title={ t("views.on_call.log.escalate.title") }
						description={ t("views.on_call.log.escalate.description") }
					>
						<EscalateForm logEntry={ log_entry } />
					</FormBand>
				) }

				<VersionHistoryList history={ history } />
			</Stack>
		</Page>
	)
}

export default OnCallLogShow

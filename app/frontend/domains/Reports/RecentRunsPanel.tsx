import { usePoll } from "@inertiajs/react"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Text } from "@/components"
import { DownloadIcon } from "@/components/Icons"
import { CollectionPanel, RecordRow } from "@/features"
import { formatter } from "@/lib"

import { hasActiveReportRun, REPORT_RUN_POLL_INTERVAL } from "./reportRuns"
import { ReportRunStatusBadge } from "./ReportRunStatusBadge"

interface RecentRunsPanelProps {
	runs: Schema.ReportRequestsIndex[]
	title: string
	showReportName?: boolean
	actions?: React.ReactNode
}

export function RecentRunsPanel({ runs, title, showReportName = true, actions }: RecentRunsPanelProps) {
	const { t } = useTranslation()
	const isRunActive = hasActiveReportRun(runs)
	const { start, stop } = usePoll(REPORT_RUN_POLL_INTERVAL, { only: ["recent_runs"] }, { autoStart: false })

	useEffect(() => {
		if(isRunActive) {
			start()
			return
		}

		stop()
	}, [isRunActive, start, stop])

	return (
		<CollectionPanel title={ title } actions={ actions } emptyLabel={ t("views.reports.runs.empty") }>
			{ runs.map(run => (
				<RecordRow
					key={ run.id }
					tone={ run.status === "failed" ? "danger" : "default" }
					title={ showReportName ? run.name : formatter.datetime.dateTimeShort(run.created_at) }
					meta={
						<Group gap="xs" wrap="wrap">
							<ReportRunStatusBadge status={ run.status } />
							<Text size="xs" c="dimmed">{ run.output_format.toUpperCase() }</Text>
							{ showReportName && (
								<Text size="xs" c="dimmed">
									{ t("views.reports.runs.requested_at", { time: formatter.datetime.fromNow(run.created_at) }) }
								</Text>
							) }
							{ run.filters_summary.length > 0 && (
								<Text size="xs" c="dimmed">
									{ run.filters_summary.map(filter => `${filter.label}: ${filter.value}`).join(" | ") }
								</Text>
							) }
							{ run.error_message && <Text size="xs" c="red">{ run.error_message }</Text> }
						</Group>
					}
					actions={ run.status === "complete" && run.download_path && (
						<Button
							component="a"
							href={ run.download_path }
							size="xs"
							variant="light"
							leftSection={ <DownloadIcon /> }
						>
							{ t("views.reports.runs.download") }
						</Button>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}

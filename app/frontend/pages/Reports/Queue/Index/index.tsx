import { useTranslation } from "react-i18next"

import { Group, Link, Page, Section, Stack, Text, Title } from "@/components"
import { QueueTable, type ReportRequestListItem } from "@/domains/Reports"
import { Routes } from "@/lib"

interface ReportsQueueIndexProps {
	report_requests: ReportRequestListItem[]
	pagination: Schema.Pagination
}

export default function ReportsQueueIndex({ report_requests }: ReportsQueueIndexProps) {
	const { t } = useTranslation()

	return (
		<Page title={ t("views.reports.queue.title") }>
			<Stack gap="md">
				<Group justify="space-between" align="center">
					<Title order={ 2 }>{ t("views.reports.queue.title") }</Title>
					<Link as="button" href={ Routes.reportDefinitions() } buttonProps={ { variant: "light" } }>
						{ t("views.reports.queue.back_to_reports") }
					</Link>
				</Group>
				<Section variant="panel">
					<QueueTable reportRequests={ report_requests } />
				</Section>
				<Text size="sm" c="dimmed">
					{ t("views.reports.queue.retention") }
				</Text>
			</Stack>
		</Page>
	)
}

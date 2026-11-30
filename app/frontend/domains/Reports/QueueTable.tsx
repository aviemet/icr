import { useTranslation } from "react-i18next"

import { Anchor, Presence, Stack, Table, DataTable, Text, type TableColumn } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"

export interface ReportRequestListItem {
	id: string
	name: string
	status: string
	requested_by_name?: string | null
	created_at: string
	completed_at?: string | null
	download_path?: string | null
	error_message?: string | null
}

interface QueueTableProps {
	reportRequests: ReportRequestListItem[]
}

export function QueueTable({ reportRequests }: QueueTableProps) {
	const { t } = useTranslation()

	if(reportRequests.length === 0) {
		return <Text>{ t("views.reports.queue.empty") }</Text>
	}

	const columns: TableColumn<ReportRequestListItem>[] = [
		{
			accessor: "name",
			title: t("views.reports.queue.name"),
			render: (request) => (
				<Stack gap={ 2 }>
					<Text>{ request.name }</Text>
					{ request.error_message && (
						<Text size="sm" c="red">{ request.error_message }</Text>
					) }
				</Stack>
			),
		},
		{
			accessor: "status",
			title: t("views.reports.queue.status"),
		},
		{
			accessor: "requested_by_name",
			title: t("views.reports.queue.requested_by"),
			render: (request) => <Presence>{ request.requested_by_name }</Presence>,
		},
		{
			accessor: "created_at",
			title: t("views.reports.queue.requested_at"),
			render: (request) => <DateTimeFormatter>{ request.created_at }</DateTimeFormatter>,
		},
		{
			accessor: "completed_at",
			title: t("views.reports.queue.completed_at"),
			render: (request) => (
				<Presence>
					{ request.completed_at
						? <DateTimeFormatter>{ request.completed_at }</DateTimeFormatter>
						: null }
				</Presence>
			),
		},
		{
			accessor: "download_path",
			title: t("views.reports.queue.download"),
			render: (request) => (
				<Presence>
					{ request.download_path
						? <Anchor href={ request.download_path }>{ t("views.reports.queue.download") }</Anchor>
						: null }
				</Presence>
			),
		},
	]

	return (
		<Table>
			<DataTable
				records={ reportRequests }
				columns={ columns }
			/>
		</Table>
	)
}

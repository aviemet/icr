import { useTranslation } from "react-i18next"

import { Badge, DataTable, Link, type TableColumn } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { Routes } from "@/lib"

interface LogEntriesTableProps {
	records: Schema.OnCallLogEntryList[]
}

export function LogEntriesTable({ records }: LogEntriesTableProps) {
	const { t } = useTranslation()

	const columns: TableColumn<Schema.OnCallLogEntryList>[] = [
		{
			accessor: "occurred_at",
			title: t("views.on_call.log.columns.occurred_at"),
			render: entry => (
				<Link href={ Routes.onCallLogEntry(entry.id) }>
					<DateTimeFormatter>{ entry.occurred_at }</DateTimeFormatter>
				</Link>
			),
		},
		{
			accessor: "caller_name",
			title: t("views.on_call.log.columns.caller"),
			render: entry => (
				<Link href={ Routes.onCallLogEntry(entry.id) }>{ entry.caller_name }</Link>
			),
		},
		{
			accessor: "holder_name",
			title: t("views.on_call.log.columns.holder"),
			render: entry => entry.holder_name,
		},
		{
			accessor: "client_name",
			title: t("views.on_call.log.columns.client"),
			render: entry => entry.client_name ?? "-",
		},
		{
			accessor: "incident_report_id",
			title: t("views.on_call.log.columns.incident"),
			render: entry => entry.incident_report_id
				? <Badge variant="light" color="red">{ t("views.on_call.log.escalated") }</Badge>
				: "-",
		},
	]

	return <DataTable columns={ columns } records={ records } />
}

import { useTranslation } from "react-i18next"

import { Anchor, DataTable, Link, Presence, Stack, Text, type TableColumn } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { Routes } from "@/lib"

import { ReportRunStatusBadge } from "./ReportRunStatusBadge"

interface HistoryTableProps {
	records: Schema.ReportRequestsIndex[]
	model: string
}

export function HistoryTable({ records, model }: HistoryTableProps) {
	const { t } = useTranslation()

	const columns: TableColumn<Schema.ReportRequestsIndex>[] = [
		{
			accessor: "name",
			title: t("views.reports.history.report"),
			render: run => (
				<Stack gap={ 2 }>
					<Link href={ Routes.reportDefinition(run.report_slug) }>{ run.name }</Link>
					{ run.error_message && <Text size="xs" c="red">{ run.error_message }</Text> }
				</Stack>
			),
		},
		{
			accessor: "status",
			title: t("views.reports.history.status"),
			render: run => <ReportRunStatusBadge status={ run.status } />,
		},
		{
			accessor: "filters_summary",
			title: t("views.reports.history.filters"),
			render: run => (
				<Presence>
					{ run.filters_summary.length > 0 && (
						<Stack gap={ 0 }>
							{ run.filters_summary.map(filter => (
								<Text key={ filter.label } size="xs">{ `${filter.label}: ${filter.value}` }</Text>
							)) }
						</Stack>
					) }
				</Presence>
			),
		},
		{
			accessor: "output_format",
			title: t("views.reports.history.format"),
			render: run => run.output_format.toUpperCase(),
		},
		{
			accessor: "requested_by_name",
			title: t("views.reports.history.requested_by"),
			render: run => <Presence>{ run.requested_by_name }</Presence>,
		},
		{
			accessor: "created_at",
			title: t("views.reports.history.requested_at"),
			render: run => <DateTimeFormatter>{ run.created_at }</DateTimeFormatter>,
		},
		{
			accessor: "completed_at",
			title: t("views.reports.history.completed_at"),
			render: run => (
				<Presence>
					{ run.completed_at && <DateTimeFormatter>{ run.completed_at }</DateTimeFormatter> }
				</Presence>
			),
		},
		{
			accessor: "download_path",
			title: t("views.reports.history.download"),
			render: run => (
				<Presence>
					{ run.status === "complete" && run.download_path && (
						<Anchor href={ run.download_path }>{ t("views.reports.history.download") }</Anchor>
					) }
				</Presence>
			),
		},
	]

	return <DataTable columns={ columns } records={ records } model={ model } />
}

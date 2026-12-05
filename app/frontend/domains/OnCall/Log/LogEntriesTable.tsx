import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Badge, DataTable, Group, Link, Text, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import * as dataTableClasses from "@/components/DataTable/DataTable.css"
import { DateTimeFormatter } from "@/components/Formatters"
import {
	DateRangeFilterInput,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"
import { useServerTableFilters } from "@/components/Table/useServerTableFilters"
import { ColumnTextFilter } from "@/domains/Employees/Table/ColumnTextFilter"
import { Routes } from "@/lib"

import {
	logEntriesFiltersFromServerValues,
	logEntriesServerFilterFields,
	logEntriesServerFilterOnly,
} from "./logEntriesTableFilters"

interface LogEntriesTableProps {
	records: Schema.OnCallLogEntryList[]
	model?: string
	serverFiltered?: boolean
}

function plainTextFromHtml(html?: string | null) {
	if(!html) return ""
	return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()
}

function clampedPlainText(html?: string | null) {
	const text = plainTextFromHtml(html)
	if(!text) return "-"

	return <Text size="sm" lineClamp={ 2 }>{ text }</Text>
}

export function LogEntriesTable({
	records,
	model = "on_call_log_entries",
	serverFiltered = true,
}: LogEntriesTableProps) {
	const { t } = useTranslation()
	const { values, setText, setDateRange } = useServerTableFilters({
		fields: logEntriesServerFilterFields,
		only: logEntriesServerFilterOnly,
		enabled: serverFiltered,
	})
	const filters = logEntriesFiltersFromServerValues(values)

	const columns: TableColumn<Schema.OnCallLogEntryList>[] = [
		{
			accessor: "occurred_at",
			title: t("views.on_call.log.columns.occurred_at"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: Boolean(filters.occurredAt.start || filters.occurredAt.end),
					filter: ({ close }: { close: () => void }) => (
						<DateRangeFilterInput
							label={ t("views.on_call.log.columns.occurred_at") }
							value={ filters.occurredAt }
							onChange={ (value: DateRangeFilterValue) => setDateRange("occurred_at", value) }
							close={ close }
						/>
					),
				}
				: {}),
			render: entry => <DateTimeFormatter>{ entry.occurred_at }</DateTimeFormatter>,
		},
		{
			accessor: "caller_name",
			title: t("views.on_call.log.columns.caller"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.callerName !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.on_call.log.columns.caller") }
							placeholder={ t("views.on_call.log.columns.caller") }
							value={ filters.callerName }
							onChange={ value => setText("caller_name", value) }
						/>
					),
				}
				: {}),
			render: entry => entry.caller_name,
		},
		{
			accessor: "holder_name",
			title: t("views.on_call.log.columns.holder"),
			sortable: false,
			render: entry => entry.holder_name,
		},
		{
			accessor: "client_name",
			title: t("views.on_call.log.columns.client"),
			sortable: false,
			render: entry => entry.client_name ?? "-",
		},
		{
			accessor: "summary",
			title: t("views.on_call.log.columns.summary"),
			sortable: false,
			width: 220,
			cellsClassName: dataTableClasses.clampedCell,
			render: entry => clampedPlainText(entry.summary),
		},
		{
			accessor: "action_taken",
			title: t("views.on_call.log.columns.action_taken"),
			sortable: false,
			width: 220,
			cellsClassName: dataTableClasses.clampedCell,
			render: entry => clampedPlainText(entry.action_taken),
		},
		{
			accessor: "incident_report_id",
			title: t("views.on_call.log.columns.incident"),
			sortable: false,
			render: entry => {
				if(!entry.escalated || !entry.incident_report_id) return "-"

				return (
					<Link href={ Routes.incidentReport(entry.incident_report_id) }>
						<Badge variant="light" color="red">{ t("views.on_call.log.escalated") }</Badge>
					</Link>
				)
			},
		},
		{
			accessor: "created_at",
			title: t("views.on_call.log.columns.created_at"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: Boolean(filters.createdAt.start || filters.createdAt.end),
					filter: ({ close }: { close: () => void }) => (
						<DateRangeFilterInput
							label={ t("views.on_call.log.columns.created_at") }
							value={ filters.createdAt }
							onChange={ (value: DateRangeFilterValue) => setDateRange("created_at", value) }
							close={ close }
						/>
					),
				}
				: {}),
			render: entry => <DateTimeFormatter>{ entry.created_at }</DateTimeFormatter>,
		},
		{
			accessor: "updated_at",
			title: t("views.on_call.log.columns.updated_at"),
			sortable: true,
			render: entry => <DateTimeFormatter>{ entry.updated_at }</DateTimeFormatter>,
		},
		{
			accessor: "actions",
			title: t("views.on_call.log.columns.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: entry => (
				<Group wrap="nowrap" gap="xs">
					<EditButton href={ Routes.editOnCallLogEntry(entry.id) } />
				</Group>
			),
		},
	]

	return (
		<DataTable
			columns={ columns }
			records={ records }
			model={ model }
			rowClassName={ dataTableClasses.clickableRow }
			onRowClick={ ({ event, record }) => {
				const target = event.target
				if(!(target instanceof Element)) return
				if(target.closest("a, button, input, label")) return

				router.visit(Routes.onCallLogEntry(record.id))
			} }
		/>
	)
}

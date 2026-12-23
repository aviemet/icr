import { useTranslation } from "react-i18next"

import { Badge, DataTable, Link, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import { DateTimeFormatter } from "@/components/Formatters"
import { Routes } from "@/lib"

interface IncidentReportTableProps {
	records: Schema.IncidentReportsIndex[]
	model?: string
}

export function IncidentReportTable({ records, model }: IncidentReportTableProps) {
	const { t } = useTranslation()

	const columns: TableColumn<Schema.IncidentReportsIndex>[] = [
		{
			accessor: "report_type",
			title: t("views.incident_reports.index.columns.report_type"),
			sortable: false,
			render: (incidentReport) => (
				<Badge
					variant="light"
					color={ incidentReport.report_type === "fir" ? "orange" : "blue" }
					size="sm"
				>
					{ t(`views.incident_reports.report_types.${incidentReport.report_type ?? "sir"}`) }
				</Badge>
			),
		},
		{
			accessor: "occurred_at",
			title: t("views.incident_reports.index.columns.occurred_at"),
			sortable: true,
			render: (incidentReport) => (
				<Link href={ Routes.incidentReport(incidentReport.id) }>
					<DateTimeFormatter>{ incidentReport.occurred_at }</DateTimeFormatter>
				</Link>
			),
		},
		{
			accessor: "reported_at",
			title: t("views.incident_reports.index.columns.reported_at"),
			sortable: true,
			render: (incidentReport) => (
				<Link href={ Routes.incidentReport(incidentReport.id) }>
					<DateTimeFormatter>{ incidentReport.reported_at }</DateTimeFormatter>
				</Link>
			),
		},
		{
			accessor: "agency_notified_at",
			title: t("views.incident_reports.index.columns.agency_notified_at"),
			sortable: true,
			render: (incidentReport) => (
				<Link href={ Routes.incidentReport(incidentReport.id) }>
					<DateTimeFormatter>{ incidentReport.agency_notified_at }</DateTimeFormatter>
				</Link>
			),
		},
		{
			accessor: "location",
			title: t("views.incident_reports.index.columns.location"),
			sortable: true,
			render: (incidentReport) => (
				<Link href={ Routes.incidentReport(incidentReport.id) }>
					{ incidentReport.location }
				</Link>
			),
		},
		{
			accessor: "finalized_at",
			title: t("views.incident_reports.index.columns.status"),
			sortable: false,
			render: (incidentReport) => (
				incidentReport.finalized_at
					? (
						<Badge variant="light" color="gray" size="sm">
							{ t("views.incident_reports.index.finalized") }
						</Badge>
					)
					: null
			),
		},
		{
			accessor: "actions",
			title: t("views.incident_reports.index.columns.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: (incidentReport) => (
				incidentReport.finalized_at
					? null
					: <EditButton href={ Routes.editIncidentReport(incidentReport.id) } />
			),
		},
	]

	return (
		<DataTable
			columns={ columns }
			records={ records }
			model={ model }
			selectable
		/>
	)
}

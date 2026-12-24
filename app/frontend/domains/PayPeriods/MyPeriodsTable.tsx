import { useTranslation } from "react-i18next"

import { Badge, DataTable, Link, Table, type TableColumn } from "@/components"
import { formatter, Routes } from "@/lib"

import { employeeTotalHours, periodRangeLabel, type EmployeeHoursMap } from "./periodTypes"
import { periodLifecycleLabel } from "./workflow"

export interface MyPayPeriodRow {
	id: string
	slug: string
	starts_at: string
	ends_at: string
	run_status: string
	finalized_at?: string | null
	timesheet_approved: boolean
	hours: EmployeeHoursMap
}

interface MyPeriodsTableProps {
	employeeSlug: string
	periods: MyPayPeriodRow[]
	pagination?: Schema.Pagination
}

export function MyPeriodsTable({ employeeSlug, periods, pagination }: MyPeriodsTableProps) {
	const { t } = useTranslation()
	const hoursLabel = (value: number | undefined) => t("views.timesheets.index.summary_hours", {
		count: formatter.number.decimal(value ?? 0, 2),
	})

	const columns: TableColumn<MyPayPeriodRow>[] = [
		{
			accessor: "range",
			title: t("views.pay_periods.index.columns.range"),
			sortable: false,
			render: (period) => (
				<Link href={ Routes.periodEmployeeReview(period.slug, employeeSlug) }>
					{ periodRangeLabel([period.starts_at, period.ends_at]) }
				</Link>
			),
		},
		{
			accessor: "run_status",
			title: t("views.pay_periods.index.columns.status"),
			sortable: false,
			render: (period) => (
				<Badge variant="light" size="sm">
					{ periodLifecycleLabel(period.run_status, t) }
				</Badge>
			),
		},
		{
			accessor: "timesheet_approved",
			title: t("views.pay_periods.mine.columns.timesheet"),
			sortable: false,
			render: (period) => (
				<Badge variant="light" size="sm" color={ period.timesheet_approved ? "green" : "yellow" }>
					{ period.timesheet_approved
						? t("views.timesheets.employee_review.status_approved")
						: t("views.timesheets.employee_review.status_pending") }
				</Badge>
			),
		},
		{
			accessor: "regular",
			title: t("views.pay_periods.mine.columns.regular"),
			sortable: false,
			render: (period) => hoursLabel(period.hours.regular_hours),
		},
		{
			accessor: "overtime",
			title: t("views.pay_periods.mine.columns.overtime"),
			sortable: false,
			render: (period) => hoursLabel(period.hours.ot_hours),
		},
		{
			accessor: "double_time",
			title: t("views.pay_periods.mine.columns.double_time"),
			sortable: false,
			render: (period) => hoursLabel(period.hours.double_time_hours),
		},
		{
			accessor: "total",
			title: t("views.pay_periods.mine.columns.total"),
			sortable: false,
			render: (period) => hoursLabel(employeeTotalHours(period.hours)),
		},
	]

	return (
		<Table.Provider>
			<DataTable
				columns={ columns }
				records={ periods }
				selectable={ false }
				emptyState={ t("views.pay_periods.mine.empty") }
			/>
			<Table.Pagination pagination={ pagination } model="my_pay_periods" />
		</Table.Provider>
	)
}

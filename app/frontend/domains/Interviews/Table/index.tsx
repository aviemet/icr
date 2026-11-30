import { useTranslation } from "react-i18next"

import { DataTable, Link, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import { Routes } from "@/lib"

export interface EmployeeInterviewTableRecord {
	id: string
	scheduled_at?: string | number | Date
	notes?: string | number | Date
}

interface EmployeeInterviewTableProps {
	records: EmployeeInterviewTableRecord[]
	model?: string
}

export function EmployeeInterviewTable({ records, model }: EmployeeInterviewTableProps) {
	const { t } = useTranslation()

	const columns: TableColumn<EmployeeInterviewTableRecord>[] = [
		{
			accessor: "scheduled_at",
			title: t("views.interviews.index.columns.scheduled_at"),
			sortable: true,
			render: (employeeInterview) => (
				<Link href={ Routes.interview(employeeInterview.id) }>
					{ String(employeeInterview.scheduled_at ?? "") }
				</Link>
			),
		},
		{
			accessor: "notes",
			title: t("views.interviews.index.columns.notes"),
			sortable: true,
			render: (employeeInterview) => (
				<Link href={ Routes.interview(employeeInterview.id) }>
					{ String(employeeInterview.notes ?? "") }
				</Link>
			),
		},
		{
			accessor: "actions",
			title: t("views.interviews.index.columns.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: (employeeInterview) => <EditButton href={ Routes.editInterview(employeeInterview.id) } />,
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

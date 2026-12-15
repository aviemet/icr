import { Group, Link, Presence, Table, DataTable, Text, type TableColumn } from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import * as classes from "@/domains/Settings/SettingsTable.css"
import { SettingsTablePaper } from "@/domains/Settings/SettingsTablePaper"
import { Routes } from "@/lib"


interface DepartmentTableProps {
	records: Schema.EmployeeDepartmentsIndex[]
}

export function DepartmentTable({ records }: DepartmentTableProps) {
	const columns: TableColumn<Schema.EmployeeDepartmentsIndex>[] = [
		{
			accessor: "name",
			title: "Name",
			render: (department) => {
				const slug = String(department.slug ?? "")
				const name = String(department.name ?? "")
				return (
					<Link href={ Routes.settingsDepartment(slug) }>
						<Text fw={ 500 } span>{ name }</Text>
					</Link>
				)
			},
		},
		{
			accessor: "description",
			title: "Description",
			render: (department) => (
				<Presence>
					{ department.description
						? <Text size="sm" lineClamp={ 2 }>{ String(department.description) }</Text>
						: null }
				</Presence>
			),
		},
		{
			accessor: "actions",
			title: "Actions",
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: (department) => {
				const slug = String(department.slug ?? "")
				const name = String(department.name ?? "")
				return (
					<Group gap="xs" wrap="nowrap">
						<EditButton
							href={ Routes.editSettingsDepartment(slug) }
							label={ name }
						/>
						<DeleteButton
							href={ Routes.settingsDepartment(slug) }
							label={ name }
						/>
					</Group>
				)
			},
		},
	]

	return (
		<SettingsTablePaper>
			<Table.Provider>
				<DataTable
					classNames={ { table: classes.table } }
					columns={ columns }
					records={ records }
					selectable={ false }
					height="auto"
					emptyState={ (
						<Text size="sm" c="dimmed">
							No departments yet. Create one to get started.
						</Text>
					) }
				/>
			</Table.Provider>
		</SettingsTablePaper>
	)
}

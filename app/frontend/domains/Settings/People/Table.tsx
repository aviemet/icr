import { Group, Link, Paper, Table, DataTable, Text, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import { CheckIcon } from "@/components/Icons"
import { Routes } from "@/lib"

import * as classes from "./PeopleTable.css"

interface PersonTableProps {
	records: Schema.PeopleIndex[]
	model?: string
	pagination?: Schema.Pagination
}

export function PersonTable({ records, model, pagination }: PersonTableProps) {
	const columns: TableColumn<Schema.PeopleIndex>[] = [
		{
			accessor: "first_name",
			title: "First Name",
			sortable: true,
			render: (person) => (
				<Link href={ Routes.settingsPerson(person.slug) }>
					<Text fw={ 500 } span>{ person.first_name }</Text>
				</Link>
			),
		},
		{
			accessor: "last_name",
			title: "Last Name",
			sortable: true,
			render: (person) => (
				<Link href={ Routes.settingsPerson(person.slug) }>
					{ person.last_name }
				</Link>
			),
		},
		{
			accessor: "user.email",
			title: "Email",
			sortable: true,
			render: (person) => (
				<Link href={ Routes.settingsPerson(person.slug) }>
					{ person.user?.email || "" }
				</Link>
			),
		},
		{
			accessor: "login_enabled",
			title: "Login Enabled",
			sortable: true,
			render: (person) => person.login_enabled ? <CheckIcon color="green" /> : null,
		},
		{
			accessor: "invitation_pending",
			title: "Invite Pending",
			sortable: false,
			render: (person) => person.invitation_pending ? <CheckIcon color="orange" /> : null,
		},
		{
			accessor: "role",
			title: "Role",
			sortable: true,
			render: (person) => person.agency_role,
		},
		{
			accessor: "actions",
			title: "Actions",
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: (person) => (
				<Group gap="xs" wrap="nowrap">
					<EditButton href={ Routes.editSettingsPerson(person.slug) } />
				</Group>
			),
		},
	]

	return (
		<Paper
			withBorder
			radius="md"
			shadow="xs"
			style={ { overflow: "hidden" } }
		>
			<Table.Provider
				selectable
				model={ model }
				pagination={ pagination }
			>
				<DataTable
					classNames={ { table: classes.table } }
					columns={ columns }
					records={ records }
					model={ model }
					selectable
					height="auto"
					emptyState={ (
						<Text size="sm" c="dimmed">
							No people yet. Invite someone to get started.
						</Text>
					) }
				/>
				{ pagination && model && (
					<Table.Pagination pagination={ pagination } model={ model } />
				) }
			</Table.Provider>
		</Paper>
	)
}

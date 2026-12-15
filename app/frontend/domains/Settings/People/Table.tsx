import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, Table, DataTable, Text, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import { CheckIcon } from "@/components/Icons"
import * as classes from "@/domains/Settings/SettingsTable.css"
import { SettingsTablePaper } from "@/domains/Settings/SettingsTablePaper"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"


interface PersonTableProps {
	records: Schema.PeopleIndex[]
	model?: string
	pagination?: Schema.Pagination
}

export function PersonTable({ records, model, pagination }: PersonTableProps) {
	const { t } = useTranslation()
	const { auth } = usePageProps()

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
					{ person.administrator && person.user?.id !== auth.user.id && (
						<Button
							size="xs"
							variant="subtle"
							color="red"
							onClick={ () => router.delete(Routes.administratorSettingsPerson(person.slug)) }
						>
							{ t("views.settings.people.remove_administrator") }
						</Button>
					) }
				</Group>
			),
		},
	]

	return (
		<SettingsTablePaper>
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
							No people yet.
						</Text>
					) }
				/>
				{ pagination && model && (
					<Table.Pagination pagination={ pagination } model={ model } />
				) }
			</Table.Provider>
		</SettingsTablePaper>
	)
}

import { TextInput } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Group, Link, Presence, type TableColumn } from "@/components"
import { EditButton, ScheduleButton } from "@/components/Button"
import { DateTimeFormatter } from "@/components/Formatters"
import { Routes } from "@/lib"

type ClientColumnFilters = {
	firstName: string
	lastName: string
	number: string
	uciNumber: string
}

function ColumnTextFilter({
	label,
	value,
	onChange,
}: {
	label: string
	value: string
	onChange: (value: string) => void
}) {
	return (
		<TextInput
			label={ label }
			placeholder={ label }
			value={ value }
			onChange={ event => onChange(event.currentTarget.value) }
		/>
	)
}

export function useClientTableColumns({
	serverFiltered,
	canUpdates = {},
	filters,
	setText,
}: {
	serverFiltered: boolean
	canUpdates?: Record<string, boolean>
	filters: ClientColumnFilters
	setText: (param: string, value: string) => void
}) {
	const { t } = useTranslation()

	const columns: TableColumn<Schema.ClientsIndex>[] = [
		{
			accessor: "people.first_name",
			title: t("views.clients.table.first_name"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.firstName !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.first_name") }
							value={ filters.firstName }
							onChange={ value => setText("first_name", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Link href={ Routes.client(client.slug) }>{ client.person.first_name }</Link>,
		},
		{
			accessor: "people.last_name",
			title: t("views.clients.table.last_name"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.lastName !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.last_name") }
							value={ filters.lastName }
							onChange={ value => setText("last_name", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Link href={ Routes.client(client.slug) }>{ client.person.last_name }</Link>,
		},
		{
			accessor: "number",
			title: t("views.clients.table.number"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.number !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.number") }
							value={ filters.number }
							onChange={ value => setText("number", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Link href={ Routes.client(client.slug) }>{ client.number }</Link>,
		},
		{
			accessor: "uci_number",
			title: t("views.clients.table.uci"),
			sortable: false,
			...(serverFiltered
				? {
					filtering: filters.uciNumber !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.uci") }
							value={ filters.uciNumber }
							onChange={ value => setText("uci_number", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Presence>{ client.uci_number }</Presence>,
		},
		{
			accessor: "active_at",
			title: t("views.clients.table.client_since"),
			sortable: true,
			render: (client) => <DateTimeFormatter tooltipFormats={ ["fromNow"] }>{ client.active_at }</DateTimeFormatter>,
		},
		{
			accessor: "actions",
			title: t("views.clients.table.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: (client) => (
				<Group wrap="nowrap" gap="xs">
					{ canUpdates[client.id] && (
						<EditButton href={ Routes.editClient(client.slug) } />
					) }
					<ScheduleButton href={ Routes.scheduleClient(client.slug) } />
				</Group>
			),

		},
	]

	return columns
}

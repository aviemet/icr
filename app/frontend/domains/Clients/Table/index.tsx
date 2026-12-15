import { DataTable } from "@/components"
import { textFilterValue, type ServerTableFilterField } from "@/components/Table/serverTableFilters"
import { useServerTableFilters } from "@/components/Table/useServerTableFilters"

import * as classes from "./ClientTable.css"
import { useClientTableColumns } from "./columns"

interface ClientTableProps {
	records: Schema.ClientsIndex[]
	canUpdates?: Record<string, boolean>
	model: string
	serverFiltered?: boolean
}

const clientServerFilterFields: ServerTableFilterField[] = [
	{ param: "first_name", kind: "text" },
	{ param: "last_name", kind: "text" },
	{ param: "number", kind: "text" },
	{ param: "uci_number", kind: "text" },
	{ param: "active_at", kind: "text" },
]

export function ClientTable({
	records,
	canUpdates = {},
	model,
	serverFiltered = false,
}: ClientTableProps) {
	const { values, setText } = useServerTableFilters({
		fields: clientServerFilterFields,
		only: [
			"clients",
			"pagination",
			"can_updates",
			"can_filter_caseload",
			"caseload_only",
		],
		enabled: serverFiltered,
	})

	const columns = useClientTableColumns({
		serverFiltered,
		canUpdates,
		filters: {
			firstName: textFilterValue(values.first_name),
			lastName: textFilterValue(values.last_name),
			number: textFilterValue(values.number),
			uciNumber: textFilterValue(values.uci_number),
		},
		setText,
	})

	return (
		<DataTable
			columns={ columns }
			records={ records }
			model={ model }
			selectable
			classNames={ { table: classes.table } }
		/>
	)
}

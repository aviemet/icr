import { DataTable } from "@/components"
import { useServerTableFilters } from "@/components/Table/useServerTableFilters"
import { employeeSelectionAvatar } from "@/domains/Employees/employeeSelectionAvatar"

import { useEmployeeTableColumns } from "./columns"
import {
	employeeFiltersFromServerValues,
	employeeServerFilterFields,
	employeeServerFilterOnly,
} from "./employeeTableFilters"

interface EmployeeTableProps {
	records: Schema.EmployeesIndex[]
	canUpdates?: Record<string, boolean>
	model?: string
	jobTitleOptions?: string[]
	serverFiltered?: boolean
}

export function EmployeeTable({
	records,
	canUpdates = {},
	model,
	jobTitleOptions = [],
	serverFiltered = false,
}: EmployeeTableProps) {
	const { values, setText, setMulti, setDateRange } = useServerTableFilters({
		fields: employeeServerFilterFields,
		only: employeeServerFilterOnly,
		enabled: serverFiltered,
	})
	const filters = employeeFiltersFromServerValues(values)
	const columns = useEmployeeTableColumns({
		serverFiltered,
		canUpdates,
		filters,
		jobTitleOptions,
		setText,
		setMulti,
		setDateRange,
	})


	return (
		<DataTable
			columns={ columns }
			records={ records }
			model={ model }
			selectable
			selectionAvatar={ employeeSelectionAvatar }
		/>
	)
}

import { DataTable } from "@/components"
import { useServerTableFilters } from "@/components/Table/useServerTableFilters"
import { employeeSelectionAvatar } from "@/domains/Employees/employeeSelectionAvatar"

import {
	applicantFiltersFromServerValues,
	applicantServerFilterFields,
	applicantServerFilterOnly,
} from "./applicantTableFilters"
import { useApplicantTableColumns } from "./columns"

interface ApplicantTableProps {
	records: Schema.EmployeesIndex[]
	canUpdates?: Record<string, boolean>
	model?: string
	jobTitleOptions?: string[]
	pipelineStageOptions?: Schema.EmployeePipelineStagesOptions[]
}

export function ApplicantTable({
	records,
	canUpdates = {},
	model,
	jobTitleOptions = [],
	pipelineStageOptions = [],
}: ApplicantTableProps) {
	const { values, setText, setMulti } = useServerTableFilters({
		fields: applicantServerFilterFields,
		only: applicantServerFilterOnly,
	})
	const filters = applicantFiltersFromServerValues(values)
	const columns = useApplicantTableColumns({
		canUpdates,
		filters,
		jobTitleOptions,
		pipelineStageOptions,
		setText,
		setMulti,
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

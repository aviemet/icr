import { useTranslation } from "react-i18next"

import { Group, Link, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import { DateTimeFormatter } from "@/components/Formatters"
import { ColumnTextFilter } from "@/components/Table"
import { employeeShowPath } from "@/domains/Employees/employeeRecordPaths"
import { employeeStatusBadgeColors } from "@/domains/Employees/employeeStatusBadgeColor"
import { EligibleForRehireFilter } from "@/domains/Employees/Table/EligibleForRehireFilter"
import { JobTitleFilter } from "@/domains/Employees/Table/JobTitleFilter"
import { StatusBadge } from "@/features"
import { Routes } from "@/lib"

import { applicantJobTitleName, type ApplicantColumnFilters } from "./filterApplicants"
import { PipelineStageFilter } from "./PipelineStageFilter"
import { StatusFilter } from "./StatusFilter"

type UseApplicantTableColumnsOptions = {
	canUpdates?: Record<string, boolean>
	filters: ApplicantColumnFilters
	jobTitleOptions: string[]
	pipelineStageOptions?: Schema.EmployeePipelineStagesOptions[]
	setText: (param: string, value: string) => void
	setMulti: (param: string, value: string[]) => void
}

export function useApplicantTableColumns({
	canUpdates = {},
	filters,
	jobTitleOptions,
	pipelineStageOptions = [],
	setText,
	setMulti,
}: UseApplicantTableColumnsOptions): TableColumn<Schema.EmployeesIndex>[] {
	const { t } = useTranslation()

	return [
		{
			accessor: "people.first_name",
			title: t("views.employees.table.first_name"),
			sortable: true,
			filtering: filters.firstName !== "",
			filter: (
				<ColumnTextFilter
					label={ t("views.employees.table.first_name") }
					placeholder={ t("views.employees.table.first_name") }
					value={ filters.firstName }
					onChange={ value => setText("first_name", value) }
				/>
			),
			render: (employee) => <Link href={ employeeShowPath(employee) }>{ employee.person.first_name }</Link>,
		},
		{
			accessor: "people.last_name",
			title: t("views.employees.table.last_name"),
			sortable: true,
			filtering: filters.lastName !== "",
			filter: (
				<ColumnTextFilter
					label={ t("views.employees.table.last_name") }
					placeholder={ t("views.employees.table.last_name") }
					value={ filters.lastName }
					onChange={ value => setText("last_name", value) }
				/>
			),
			render: (employee) => <Link href={ employeeShowPath(employee) }>{ employee.person.last_name }</Link>,
		},
		{
			accessor: "employee.job_titles.name",
			title: t("views.employees.table.job_title"),
			sortable: true,
			filtering: filters.jobTitle !== "" || filters.jobTitles.length > 0,
			filter: (
				<JobTitleFilter
					options={ jobTitleOptions }
					searchValue={ filters.jobTitle }
					onSearchChange={ value => setText("job_title", value) }
					selectedTitles={ filters.jobTitles }
					onSelectedTitlesChange={ value => setMulti("job_titles", value) }
				/>
			),
			render: (employee) => applicantJobTitleName(employee),
		},
		{
			accessor: "pipeline_stage",
			title: t("views.applicants.table.stage"),
			filtering: filters.pipelineStageIds.length > 0,
			filter: (
				<PipelineStageFilter
					options={ pipelineStageOptions }
					selectedIds={ filters.pipelineStageIds }
					onSelectedIdsChange={ value => setMulti("pipeline_stage_ids", value) }
				/>
			),
			render: (employee) => employee.pipeline_stage?.name ?? "",
		},
		{
			accessor: "pipeline_owner_name",
			title: t("views.applicants.table.owner"),
			render: (employee) => employee.pipeline_owner_name ?? "",
		},
		{
			accessor: "next_interview_at",
			title: t("views.applicants.table.next_interview"),
			render: (employee) => (
				employee.next_interview_at
					? <DateTimeFormatter>{ employee.next_interview_at }</DateTimeFormatter>
					: ""
			),
		},
		{
			accessor: "status",
			title: t("views.employees.table.status"),
			sortable: true,
			filtering: filters.statuses.length > 0,
			filter: (
				<StatusFilter
					selectedStatuses={ filters.statuses }
					onSelectedStatusesChange={ value => setMulti("statuses", value) }
				/>
			),
			render: (employee) => (
				<StatusBadge
					status={ employee.status }
					colors={ employeeStatusBadgeColors }
					label={ t(`views.employees.table.statuses.${employee.status}`) }
				/>
			),
		},
		{
			accessor: "eligible_for_hire",
			title: t("views.employees.table.eligible_for_rehire"),
			filtering: filters.eligibleForHire !== "",
			filter: (
				<EligibleForRehireFilter
					value={ filters.eligibleForHire }
					onChange={ value => setText("eligible_for_hire", value) }
				/>
			),
			render: (employee) => (
				employee.eligible_for_hire
					? t("views.employees.table.eligible_for_rehire_yes")
					: t("views.employees.table.eligible_for_rehire_no")
			),
		},
		{
			accessor: "actions",
			title: t("views.employees.table.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: (employee) => (
				<Group wrap="nowrap" gap="xs">
					{ canUpdates[employee.id] && (
						<EditButton href={ Routes.editEmployee(employee.slug) } />
					) }
				</Group>
			),
		},
	]
}

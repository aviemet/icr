import { useTranslation } from "react-i18next"

import { Badge, Group, Link, Presence, Text, type TableColumn } from "@/components"
import { EditButton, ScheduleButton } from "@/components/Button"
import {
	CurrencyFormatter,
	DateTimeFormatter,
	EmailFormatter,
	SafePhoneFormatter,
} from "@/components/Formatters"
import {
	DateRangeFilterInput,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"
import { employeeStatusBadgeColor } from "@/domains/Employees/employeeStatusBadgeColor"
import { Routes } from "@/lib"
import { languageLabel } from "@/lib/languages"

import { ColumnTextFilter } from "./ColumnTextFilter"
import { EligibleForRehireFilter } from "./EligibleForRehireFilter"
import {
	employeeDepartmentName,
	employeeJobTitleName,
	type EmployeeColumnFilters,
} from "./filterEmployees"
import { JobTitleFilter } from "./JobTitleFilter"
import { OvertimePolicyFilter } from "./OvertimePolicyFilter"

type UseEmployeeTableColumnsOptions = {
	serverFiltered: boolean
	canUpdates?: Record<string, boolean>
	filters: EmployeeColumnFilters
	jobTitleOptions: string[]
	setText: (param: string, value: string) => void
	setMulti: (param: string, value: string[]) => void
	setDateRange: (param: string, value: DateRangeFilterValue) => void
}

function serverTextFilter(
	label: string,
	value: string,
	onChange: (value: string) => void,
) {
	return {
		filtering: value !== "",
		filter: (
			<ColumnTextFilter
				label={ label }
				placeholder={ label }
				value={ value }
				onChange={ onChange }
			/>
		),
	}
}

function renderOptionalDate(value?: Date | string | null) {
	if(!value) return <Presence>{ null }</Presence>

	return (
		<DateTimeFormatter format="dateShort" tooltipFormats={ ["fromNow"] }>
			{ value }
		</DateTimeFormatter>
	)
}

function renderClampedText(value?: string | null) {
	if(!value) return <Presence>{ null }</Presence>

	return <Text size="sm" lineClamp={ 2 }>{ value }</Text>
}

export function useEmployeeTableColumns({
	serverFiltered,
	canUpdates = {},
	filters,
	jobTitleOptions,
	setText,
	setMulti,
	setDateRange,
}: UseEmployeeTableColumnsOptions): TableColumn<Schema.EmployeesIndex>[] {
	const { t } = useTranslation()

	const loginLabel = (employee: Schema.EmployeesIndex) => {
		if(employee.person.invitation_pending) return t("views.employees.table.login_invited")
		if(employee.person.login_enabled) return t("views.employees.table.login_enabled")

		return t("views.employees.table.login_none")
	}

	return [
		{
			accessor: "people.first_name",
			title: t("views.employees.table.first_name"),
			sortable: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.first_name"),
					filters.firstName,
					value => setText("first_name", value),
				)
				: {}),
			render: (employee) => <Link href={ Routes.employee(employee.slug) }>{ employee.person.first_name }</Link>,
		},
		{
			accessor: "people.middle_name",
			title: t("views.employees.table.middle_name"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.middle_name"),
					filters.middleName,
					value => setText("middle_name", value),
				)
				: {}),
			render: (employee) => <Presence>{ employee.person.middle_name }</Presence>,
		},
		{
			accessor: "people.last_name",
			title: t("views.employees.table.last_name"),
			sortable: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.last_name"),
					filters.lastName,
					value => setText("last_name", value),
				)
				: {}),
			render: (employee) => <Link href={ Routes.employee(employee.slug) }>{ employee.person.last_name }</Link>,
		},
		{
			accessor: "people.nick_name",
			title: t("views.employees.table.nickname"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.nickname"),
					filters.nickName,
					value => setText("nick_name", value),
				)
				: {}),
			render: (employee) => <Presence>{ employee.person.nick_name }</Presence>,
		},
		{
			accessor: "job_titles.name",
			title: t("views.employees.table.job_title"),
			sortable: true,
			...(serverFiltered
				? {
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
				}
				: {}),
			render: (employee) => employeeJobTitleName(employee),
		},
		{
			accessor: "status",
			title: t("views.employees.table.status"),
			sortable: true,
			render: (employee) => (
				<Badge variant="light" color={ employeeStatusBadgeColor(employee.status) } size="sm">
					{ t(`views.employees.table.statuses.${employee.status}`) }
				</Badge>
			),
		},
		{
			accessor: "number",
			title: t("views.employees.table.number"),
			sortable: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.number"),
					filters.number,
					value => setText("number", value),
				)
				: {}),
			render: (employee) => <Presence>{ employee.number }</Presence>,
		},
		{
			accessor: "active_at",
			title: t("views.employees.table.hire_date"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.hireDate.start !== "" && filters.hireDate.end !== "",
					filter: ({ close }) => (
						<DateRangeFilterInput
							label={ t("views.employees.table.hire_date") }
							placeholder={ t("views.employees.table.hire_date") }
							value={ filters.hireDate }
							onChange={ value => setDateRange("active_at", value) }
							close={ close }
						/>
					),
				}
				: {}),
			render: (employee) => renderOptionalDate(employee.active_at),
		},
		{
			accessor: "preferred_language",
			title: t("views.employees.table.language"),
			sortable: false,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.language"),
					filters.preferredLanguage,
					value => setText("preferred_language", value),
				)
				: {}),
			render: (employee) => <Presence>{ languageLabel(employee.preferred_language) }</Presence>,
		},
		{
			accessor: "dob",
			title: t("views.employees.table.date_of_birth"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => renderOptionalDate(employee.person.dob),
		},
		{
			accessor: "phone_number",
			title: t("views.employees.table.phone"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => <SafePhoneFormatter>{ employee.phone_number }</SafePhoneFormatter>,
		},
		{
			accessor: "email_address",
			title: t("views.employees.table.email"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => (
				employee.email_address
					? <EmailFormatter>{ employee.email_address }</EmailFormatter>
					: <Presence>{ null }</Presence>
			),
		},
		{
			accessor: "city",
			title: t("views.employees.table.city"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => <Presence>{ employee.city }</Presence>,
		},
		{
			accessor: "inactive_at",
			title: t("views.employees.table.end_date"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? {
					filtering: filters.endDate.start !== "" && filters.endDate.end !== "",
					filter: ({ close }) => (
						<DateRangeFilterInput
							label={ t("views.employees.table.end_date") }
							placeholder={ t("views.employees.table.end_date") }
							value={ filters.endDate }
							onChange={ value => setDateRange("inactive_at", value) }
							close={ close }
						/>
					),
				}
				: {}),
			render: (employee) => renderOptionalDate(employee.inactive_at),
		},
		{
			accessor: "departments.name",
			title: t("views.employees.table.department"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.department"),
					filters.department,
					value => setText("department", value),
				)
				: {}),
			render: (employee) => <Presence>{ employeeDepartmentName(employee) }</Presence>,
		},
		{
			accessor: "manager_name",
			title: t("views.employees.table.manager"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => <Presence>{ employee.manager_name }</Presence>,
		},
		{
			accessor: "overtime_policy",
			title: t("views.employees.table.overtime_policy"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? {
					filtering: filters.overtimePolicies.length > 0,
					filter: (
						<OvertimePolicyFilter
							selectedPolicies={ filters.overtimePolicies }
							onSelectedPoliciesChange={ value => setMulti("overtime_policy", value) }
						/>
					),
				}
				: {}),
			render: (employee) => t(`views.employees.table.overtime_policies.${employee.overtime_policy}`),
		},
		{
			accessor: "current_pay_rate",
			title: t("views.employees.table.pay_rate"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => {
				const payRate = employee.current_pay_rate
				if(!payRate) return <Presence>{ null }</Presence>

				return (
					<Group gap="xs" wrap="nowrap">
						<CurrencyFormatter>{ payRate.rate }</CurrencyFormatter>
						<Text size="sm">{ t(`views.employees.periods.${payRate.period}`) }</Text>
					</Group>
				)
			},
		},
		{
			accessor: "login",
			title: t("views.employees.table.login"),
			sortable: false,
			defaultHidden: true,
			render: (employee) => loginLabel(employee),
		},
		{
			accessor: "users.email",
			title: t("views.employees.table.login_email"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.login_email"),
					filters.loginEmail,
					value => setText("login_email", value),
				)
				: {}),
			render: (employee) => (
				employee.login_email
					? <EmailFormatter>{ employee.login_email }</EmailFormatter>
					: <Presence>{ null }</Presence>
			),
		},
		{
			accessor: "communication_notes",
			title: t("views.employees.table.communication_notes"),
			sortable: false,
			defaultHidden: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.communication_notes"),
					filters.communicationNotes,
					value => setText("communication_notes", value),
				)
				: {}),
			render: (employee) => renderClampedText(employee.communication_notes),
		},
		{
			accessor: "termination_reason",
			title: t("views.employees.table.termination_reason"),
			sortable: false,
			defaultHidden: true,
			...(serverFiltered
				? serverTextFilter(
					t("views.employees.table.termination_reason"),
					filters.terminationReason,
					value => setText("termination_reason", value),
				)
				: {}),
			render: (employee) => renderClampedText(employee.termination_reason),
		},
		{
			accessor: "eligible_for_hire",
			title: t("views.employees.table.eligible_for_rehire"),
			sortable: true,
			defaultHidden: true,
			...(serverFiltered
				? {
					filtering: filters.eligibleForRehire !== "",
					filter: (
						<EligibleForRehireFilter
							value={ filters.eligibleForRehire }
							onChange={ value => setText("eligible_for_hire", value) }
						/>
					),
				}
				: {}),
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
					<ScheduleButton href={ Routes.scheduleEmployee(employee.slug) } />
				</Group>
			),
		},
	]
}

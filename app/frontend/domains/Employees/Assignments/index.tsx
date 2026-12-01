import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { Checkbox, DateInput, Select } from "@/components/Inputs"
import { ClientsDropdown, EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { CollectionAddModal, CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

interface EmployeeAssignmentsProps {
	employee: Schema.EmployeesShow
}

function DateRangeMeta({
	starts,
	ends,
	currentLabel,
}: {
	starts: string | Date | null | undefined
	ends: string | Date | null | undefined
	currentLabel: string
}) {
	return (
		<span>
			{ starts ? <DateTimeFormatter>{ starts }</DateTimeFormatter> : "-" }
			{ " - " }
			{ ends ? <DateTimeFormatter>{ ends }</DateTimeFormatter> : currentLabel }
		</span>
	)
}

function startsAtMeta(starts: string | Date | null | undefined) {
	if(!starts) return "-"
	return <DateTimeFormatter>{ starts }</DateTimeFormatter>
}

export function EmployeeAssignments({ employee }: EmployeeAssignmentsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const currentLabel = t("views.common.dates.current")

	return (
		<Stack gap="lg">
			<CollectionPanel
				title={ t("views.employees.show.assignments.managers") }
				count={ employee.managers_employees_managers.length }
				emptyLabel={ t("views.employees.show.assignments.empty_managers") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.assignments.add_manager") }
					>
						<Form
							action={ Routes.employeeManagers(employee.slug) }
							method="post"
							initialData={ {
								employees_manager: {
									manager_id: "",
									starts_at: "",
									ends_at: "",
									primary: false,
								},
							} }
						>
							<Stack gap="sm">
								<EmployeesDropdown name="employees_manager.manager_id" label={ t("views.employees.show.assignments.manager") } />
								<DateInput name="employees_manager.starts_at" label={ t("views.common.dates.starts") } />
								<DateInput name="employees_manager.ends_at" label={ t("views.common.dates.ends") } />
								<Checkbox name="employees_manager.primary" label={ t("views.employees.show.assignments.primary_manager") } />
								<Submit>{ t("views.employees.show.assignments.add_manager") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ employee.managers_employees_managers.map(assignment => (
					<RecordRow
						key={ assignment.id }
						title={ assignment.primary
							? `${assignment.manager.person.name} (${t("views.employees.show.assignments.primary")})`
							: assignment.manager.person.name }
						meta={ (
							<DateRangeMeta
								starts={ assignment.starts_at }
								ends={ assignment.ends_at }
								currentLabel={ currentLabel }
							/>
						) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.employeeManager(employee.slug, assignment.id) }
									label={ assignment.manager.person.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.employees.show.assignments.attended_clients") }
				count={ employee.clients_attendants.length }
				emptyLabel={ t("views.employees.show.assignments.empty_attended") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.assignments.add_attended_client") }
					>
						<Form
							action={ Routes.employeeClientAttendants(employee.slug) }
							method="post"
							initialData={ {
								clients_attendant: {
									client_id: "",
									role: "attendant",
									starts_at: "",
								},
							} }
						>
							<Stack gap="sm">
								<ClientsDropdown name="clients_attendant.client_id" />
								<DateInput name="clients_attendant.starts_at" label={ t("views.common.dates.starts") } />
								<Select
									name="clients_attendant.role"
									label={ t("views.employees.show.assignments.role") }
									options={ [
										{ value: "attendant", label: t("views.clients.show.care.roles.attendant") },
										{ value: "backup", label: t("views.clients.show.care.roles.backup") },
									] }
									clearable={ false }
								/>
								<Submit>{ t("views.employees.show.assignments.assign_client") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ employee.clients_attendants.map(assignment => (
					<RecordRow
						key={ assignment.id }
						title={ assignment.role === "backup"
							? `${assignment.client.person.name} (${t("views.employees.show.assignments.backup")})`
							: assignment.client.person.name }
						meta={ startsAtMeta(assignment.starts_at) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.employeeClientAttendant(employee.slug, assignment.id) }
									label={ assignment.client.person.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.employees.show.assignments.managed_clients") }
				count={ employee.clients_managers.length }
				emptyLabel={ t("views.employees.show.assignments.empty_managed") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.assignments.add_managed_client") }
					>
						<Form
							action={ Routes.employeeClientManagers(employee.slug) }
							method="post"
							initialData={ {
								clients_manager: {
									client_id: "",
									starts_at: "",
									ends_at: "",
								},
							} }
						>
							<Stack gap="sm">
								<ClientsDropdown name="clients_manager.client_id" />
								<DateInput name="clients_manager.starts_at" label={ t("views.common.dates.starts") } />
								<DateInput name="clients_manager.ends_at" label={ t("views.common.dates.ends") } />
								<Submit>{ t("views.employees.show.assignments.assign_client") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ employee.clients_managers.map(assignment => (
					<RecordRow
						key={ assignment.id }
						title={ assignment.client.person.name }
						meta={ (
							<DateRangeMeta
								starts={ assignment.starts_at }
								ends={ assignment.ends_at }
								currentLabel={ currentLabel }
							/>
						) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.employeeClientManager(employee.slug, assignment.id) }
									label={ assignment.client.person.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}

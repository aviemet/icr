import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit, useFormField } from "@/components/Form"
import { DateInput, SegmentedControl, Select } from "@/components/Inputs"
import { Routes } from "@/lib"

type TrainingScope = "all" | "general" | "employee_clients" | "client"

interface AssignTrainingFormProps {
	employee: Schema.EmployeesShow
	trainingOptions: Schema.EmployeeTrainingsOptions[]
}

function formatTrainingLabel(training: Schema.EmployeeTrainingsOptions): string {
	const name = training.name ?? training.id
	const clients = training.clients ?? []
	if(clients.length === 0) return name

	const clientNames = clients
		.map(client => client.name || client.slug)
		.filter(Boolean)
		.join(", ")

	return clientNames ? `${name} (${clientNames})` : name
}

function filterTrainingOptions(
	trainingOptions: Schema.EmployeeTrainingsOptions[],
	scope: TrainingScope,
	selectedClientId: string | null,
	employeeClientIds: Set<string>,
) {
	return trainingOptions.filter(training => {
		const clients = training.clients ?? []
		if(scope === "general") {
			return clients.length === 0
		}
		if(scope === "employee_clients") {
			return clients.some(client => employeeClientIds.has(client.id))
		}
		if(scope === "client") {
			if(!selectedClientId) return clients.length > 0
			return clients.some(client => client.id === selectedClientId)
		}
		return true
	})
}

function AssignTrainingFields({ employee, trainingOptions }: AssignTrainingFormProps) {
	const { t } = useTranslation()
	const [scope, setScope] = useState<TrainingScope>("all")
	const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
	const [selectedTrainingId, setSelectedTrainingId] = useFormField("employees_training.training_id")

	const employeeClientIds = useMemo(() => {
		const ids = new Set<string>()
		for(const client of employee.attended_clients ?? []) {
			ids.add(client.id)
		}
		for(const client of employee.managed_clients ?? []) {
			ids.add(client.id)
		}
		return ids
	}, [employee.attended_clients, employee.managed_clients])

	const clientOptions = useMemo(() => {
		const clientsById = new Map<string, string>()
		for(const training of trainingOptions) {
			for(const client of training.clients ?? []) {
				if(!clientsById.has(client.id)) {
					clientsById.set(client.id, client.name || client.slug || client.id)
				}
			}
		}

		return Array.from(clientsById.entries())
			.map(([value, label]) => ({ value, label }))
			.sort((first, second) => first.label.localeCompare(second.label))
	}, [trainingOptions])

	const scopeOptions = useMemo(() => {
		const items = [
			{ value: "all", label: t("views.employees.show.trainings.scope.all") },
			{ value: "general", label: t("views.employees.show.trainings.scope.general") },
		]

		if(employeeClientIds.size > 0) {
			items.push({
				value: "employee_clients",
				label: t("views.employees.show.trainings.scope.employee_clients"),
			})
		}

		if(clientOptions.length > 0) {
			items.push({
				value: "client",
				label: t("views.employees.show.trainings.scope.client"),
			})
		}

		return items
	}, [clientOptions.length, employeeClientIds.size, t])

	const filteredOptions = useMemo(
		() => filterTrainingOptions(trainingOptions, scope, selectedClientId, employeeClientIds).map(training => ({
			value: training.id,
			label: formatTrainingLabel(training),
		})),
		[scope, selectedClientId, trainingOptions, employeeClientIds],
	)

	const syncSelectedTraining = (nextScope: TrainingScope, nextClientId: string | null) => {
		if(!selectedTrainingId) return

		const stillVisible = filterTrainingOptions(
			trainingOptions,
			nextScope,
			nextClientId,
			employeeClientIds,
		).some(
			training => training.id === selectedTrainingId,
		)
		if(!stillVisible) {
			setSelectedTrainingId("")
		}
	}

	const handleScopeChange = (nextValue: string) => {
		const nextScope = nextValue as TrainingScope
		const nextClientId = nextScope === "client" ? selectedClientId : null
		setScope(nextScope)
		if(nextScope !== "client") {
			setSelectedClientId(null)
		}
		syncSelectedTraining(nextScope, nextClientId)
	}

	const handleClientChange = (nextClientId: string | null) => {
		setSelectedClientId(nextClientId)
		syncSelectedTraining(scope, nextClientId)
	}

	return (
		<Stack gap="sm">
			{ scopeOptions.length > 1 && (
				<SegmentedControl
					label={ t("views.employees.show.trainings.fields.scope") }
					options={ scopeOptions }
					value={ scope }
					onChange={ handleScopeChange }
					fullWidth
				/>
			) }
			{ scope === "client" && (
				<Select
					id="assign-training-client-filter"
					label={ t("views.employees.show.trainings.fields.client") }
					placeholder={ t("views.employees.show.trainings.fields.client_placeholder") }
					options={ clientOptions }
					value={ selectedClientId }
					onChange={ handleClientChange }
					searchable
					clearable
				/>
			) }
			<Select
				name="employees_training.training_id"
				label={ t("views.employees.show.trainings.fields.training") }
				placeholder={ t("views.employees.show.trainings.fields.training_placeholder") }
				options={ filteredOptions }
				searchable
				clearable
				required
			/>
			<DateInput
				name="employees_training.due_on"
				label={ t("views.employees.show.trainings.fields.due_on") }
			/>
			<Submit>{ t("views.employees.show.trainings.assign") }</Submit>
		</Stack>
	)
}

export function AssignTrainingForm({ employee, trainingOptions }: AssignTrainingFormProps) {
	return (
		<Form
			action={ Routes.employeeTrainings(employee.slug) }
			method="post"
			initialData={ {
				employees_training: {
					training_id: "",
					due_on: "",
				},
			} }
		>
			<AssignTrainingFields
				employee={ employee }
				trainingOptions={ trainingOptions }
			/>
		</Form>
	)
}

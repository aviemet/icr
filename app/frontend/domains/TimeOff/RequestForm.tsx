import { useTranslation } from "react-i18next"

import { Box, Grid, Group, Link } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeInput, NumberInput, Select } from "@/components/Inputs"
import { Routes } from "@/lib"

import { RequestHoursSummary } from "./RequestHoursSummary"

export interface RequestFormEmployee {
	id: string
	full_name?: string | null
	name?: string | null
}

export interface RequestFormProps {
	managedEmployees?: RequestFormEmployee[]
	recordLeave?: boolean
	canCreateForOthers?: boolean
	selectedEmployeeId?: string
}

export function RequestForm({
	managedEmployees = [],
	recordLeave = false,
	canCreateForOthers = false,
	selectedEmployeeId,
}: RequestFormProps) {
	const { t } = useTranslation()
	const showEmployeePicker = recordLeave && canCreateForOthers && managedEmployees.length > 0

	const kindOptions = [
		{ value: "pto", label: t("views.time_off.index.kind_pto") },
		{ value: "sick", label: t("views.time_off.index.kind_sick") },
	]
	const employeeOptions = managedEmployees.map(employee => ({
		value: employee.id,
		label: employee.full_name ?? employee.name ?? employee.id,
	}))
	const selectedEmployeeOption = employeeOptions.find(option => option.value === selectedEmployeeId)

	return (
		<Form
			action={ Routes.timeOffRequests() }
			method="post"
			initialData={ {
				time_off_request: {
					employee_id: showEmployeePicker ? (selectedEmployeeOption?.value ?? employeeOptions[0]?.value ?? "") : "",
					kind: "pto",
					starts_at: "",
					ends_at: "",
					hours_per_day: 8,
				},
			} }
		>
			<Grid>
				{ showEmployeePicker && (
					<Grid.Col span={ 12 }>
						<Box maw={ 280 }>
							<Select
								name="time_off_request.employee_id"
								label={ t("views.time_off.index.employee") }
								options={ employeeOptions }
								searchable
								clearable={ false }
								required
							/>
						</Box>
					</Grid.Col>
				) }
				<Grid.Col span={ 12 }>
					<Box maw={ 200 }>
						<Select
							name="time_off_request.kind"
							label={ t("views.time_off.index.kind") }
							options={ kindOptions }
							searchable={ false }
							clearable={ false }
						/>
					</Box>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Group gap="md" align="flex-start" wrap="wrap">
						<Box w={ 260 } maw="100%">
							<DateTimeInput
								name="time_off_request.starts_at"
								label={ t("views.time_off.index.starts_at") }
								required
							/>
						</Box>
						<Box w={ 260 } maw="100%">
							<DateTimeInput
								name="time_off_request.ends_at"
								label={ t("views.time_off.index.ends_at") }
								required
							/>
						</Box>
					</Group>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Box maw={ 120 }>
						<NumberInput
							name="time_off_request.hours_per_day"
							label={ t("views.time_off.index.hours_per_day") }
							decimalScale={ 2 }
							min={ 0.25 }
							required
						/>
					</Box>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<RequestHoursSummary />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Group gap="sm">
						<Submit>
							{ showEmployeePicker
								? t("views.time_off.index.submit_record")
								: t("views.time_off.index.submit") }
						</Submit>
						<Link
							as="button"
							href={ Routes.timeOffRequests() }
							buttonProps={ { variant: "default" } }
						>
							{ t("views.common.actions.cancel") }
						</Link>
					</Group>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

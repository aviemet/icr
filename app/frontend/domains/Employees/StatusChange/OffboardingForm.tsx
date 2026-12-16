import { useTranslation } from "react-i18next"

import { Grid, Title } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Switch, Textarea } from "@/components/Inputs"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"

import {
	OffboardingLastDayFields,
	OffboardingScheduleNotice,
	useOffboardingLastDayState,
} from "./OffboardingLastDayFields"
import { useOffboardSubmit } from "./useOffboardSubmit"

export interface OffboardingFormProps {
	employee: Schema.EmployeesShow
	kind: "termination" | "resignation"
}

export function OffboardingForm({ employee, kind }: OffboardingFormProps) {
	const { t } = useTranslation()
	const labels = kind === "termination"
		? {
			title: t("views.employees.status.offboarding.termination_title"),
			notes: t("views.employees.status.offboarding.termination_notes"),
			placeholder: t("views.employees.status.offboarding.termination_placeholder"),
			scheduled: t("views.employees.status.offboarding.termination_scheduled"),
			submitFuture: t("views.employees.status.offboarding.schedule_termination"),
			submitNow: t("views.employees.status.offboarding.process_termination"),
		}
		: {
			title: t("views.employees.status.offboarding.resignation_title"),
			notes: t("views.employees.status.offboarding.resignation_notes"),
			placeholder: t("views.employees.status.offboarding.resignation_placeholder"),
			scheduled: t("views.employees.status.offboarding.resignation_scheduled"),
			submitFuture: t("views.employees.status.offboarding.schedule_resignation"),
			submitNow: t("views.employees.status.offboarding.record_resignation"),
		}
	const lastDay = useOffboardingLastDayState()
	const submitWith = useOffboardSubmit(employee.slug)

	return (
		<Form
			action={ employeeStatusPath(employee) }
			method="put"
			initialData={ {
				employee: {
					event: "terminate",
					inactive_at: lastDay.date,
					inactive_at_time: "",
					eligible_for_hire: true,
					termination_reason: "",
				},
			} }
			submitWith={ submitWith }
		>
			<Grid>
				<Grid.Col span={ 12 }>
					<Title>{ labels.title }</Title>
				</Grid.Col>

				<OffboardingLastDayFields
					date={ lastDay.date }
					time={ lastDay.time }
					onDateChange={ lastDay.setDate }
					onTimeChange={ lastDay.setTime }
				/>

				<Grid.Col
					span={ { xxs: 12, xs: 4 } }
					style={ { display: "flex", alignItems: "flex-end", justifyContent: "flex-end" } }
				>
					<Switch
						name="employee.eligible_for_hire"
						label={ t("views.employees.status.offboarding.eligible_for_rehire") }
						defaultChecked
					/>
				</Grid.Col>

				<Grid.Col span={ { xxs: 12 } }>
					<Textarea
						name="employee.termination_reason"
						label={ labels.notes }
						placeholder={ labels.placeholder }
						required
					/>
				</Grid.Col>

				<Grid.Col span={ 12 }>
					<OffboardingScheduleNotice
						label={ labels.scheduled }
						date={ lastDay.date }
						time={ lastDay.time }
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ lastDay.isFuture ? labels.submitFuture : labels.submitNow }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

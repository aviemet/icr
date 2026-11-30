import { useTranslation } from "react-i18next"

import { Grid, Title } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Switch, Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

import {
	OffboardingLastDayFields,
	OffboardingScheduleNotice,
	useOffboardingLastDayState,
} from "./OffboardingLastDayFields"
import { useOffboardSubmit } from "./useOffboardSubmit"

export interface TerminationFormProps {
	employee: Schema.EmployeesShow
}

export function TerminationForm({ employee }: TerminationFormProps) {
	const { t } = useTranslation()
	const lastDay = useOffboardingLastDayState()
	const submitWith = useOffboardSubmit(employee.slug)

	return (
		<Form
			action={ Routes.statusEmployee(employee.slug) }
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
					<Title>{ t("views.employees.status.offboarding.termination_title") }</Title>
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
						label={ t("views.employees.status.offboarding.termination_notes") }
						placeholder={ t("views.employees.status.offboarding.termination_placeholder") }
						required
					/>
				</Grid.Col>

				<Grid.Col span={ 12 }>
					<OffboardingScheduleNotice
						label={ t("views.employees.status.offboarding.termination_scheduled") }
						date={ lastDay.date }
						time={ lastDay.time }
					/>
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ lastDay.isFuture
							? t("views.employees.status.offboarding.schedule_termination")
							: t("views.employees.status.offboarding.process_termination") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

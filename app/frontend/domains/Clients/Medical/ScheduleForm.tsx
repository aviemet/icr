import { useTranslation } from "react-i18next"

import { Grid, Text } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateInput } from "@/components/Inputs"
import { Routes } from "@/lib"
import { useAgencyTime, usePageProps } from "@/lib/hooks"

import { currentSchedule, scheduleFormData } from "./prescriptionHelpers"
import { ScheduleFields } from "./ScheduleFields"

interface ScheduleFormProps {
	clientSlug: string
	prescription: Schema.PrescriptionsPersisted
	onSuccess: () => void
}

export function ScheduleForm({ clientSlug, prescription, onSuccess }: ScheduleFormProps) {
	const { t } = useTranslation()
	const { settings } = usePageProps()
	const agencyTime = useAgencyTime()

	return (
		<Form
			action={ Routes.clientPrescriptionSchedule(clientSlug, prescription.id) }
			method="patch"
			initialData={ {
				effective_on: agencyTime.dayKey(new Date()),
				schedule: scheduleFormData(currentSchedule(prescription), settings),
			} }
			onSuccess={ onSuccess }
		>
			<Grid>
				<Grid.Col span={ 12 }>
					<Text size="sm" c="dimmed">{ t("views.medications.orders.schedule_hint") }</Text>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<ScheduleFields prefix="schedule" />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<DateInput name="effective_on" label={ t("views.medications.orders.effective_on") } required />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>{ t("views.medications.orders.save_times") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

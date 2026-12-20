import { useTranslation } from "react-i18next"

import { Alert, Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateInput, Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"

interface DiscontinueFormProps {
	clientSlug: string
	prescription: Schema.PrescriptionsPersisted
	onSuccess: () => void
}

export function DiscontinueForm({ clientSlug, prescription, onSuccess }: DiscontinueFormProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()

	return (
		<Form
			action={ Routes.discontinueClientPrescription(clientSlug, prescription.id) }
			method="post"
			initialData={ { ends_at: agencyTime.dayKey(new Date()), discontinued_reason: "" } }
			onSuccess={ onSuccess }
		>
			<Grid>
				<Grid.Col span={ 12 }>
					<Alert color="yellow" variant="light">{ t("views.medications.orders.discontinue_hint") }</Alert>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<DateInput name="ends_at" label={ t("views.medications.orders.last_day") } required />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea
						name="discontinued_reason"
						label={ t("views.medications.orders.discontinue_reason") }
						minRows={ 2 }
						required
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit color="red">{ t("views.medications.orders.discontinue") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

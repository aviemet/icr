import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { SegmentedControl, Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

const EFFECTIVENESS = ["effective", "partially_effective", "not_effective"] as const

interface FollowUpFormProps {
	administration: Schema.MarAdministrationsPersisted
	onSuccess?: () => void
}

export function FollowUpForm({ administration, onSuccess }: FollowUpFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.followUpMarAdministration(administration.id) }
			method="post"
			initialData={ { prn_effectiveness: "", prn_follow_up_notes: "" } }
			onSuccess={ onSuccess }
		>
			<Stack gap="md">
				<SegmentedControl
					name="prn_effectiveness"
					label={ t("views.medications.follow_up.effectiveness") }
					options={ EFFECTIVENESS.map(value => ({ value, label: t(`views.medications.effectiveness.${value}`) })) }
					fullWidth
					required
				/>
				<Textarea name="prn_follow_up_notes" label={ t("views.medications.follow_up.notes") } minRows={ 2 } />
				<Submit>{ t("views.medications.follow_up.submit") }</Submit>
			</Stack>
		</Form>
	)
}

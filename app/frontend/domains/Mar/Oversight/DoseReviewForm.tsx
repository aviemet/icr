import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

interface DoseReviewFormProps {
	doseId: string
}

export function DoseReviewForm({ doseId }: DoseReviewFormProps) {
	const { t } = useTranslation()

	return (
		<Form action={ Routes.reviewMarDose(doseId) } method="post" initialData={ { review_notes: "" } }>
			<Stack gap="md">
				<Textarea
					name="review_notes"
					label={ t("views.medications.oversight.review_notes") }
					description={ t("views.medications.oversight.review_notes_hint") }
					minRows={ 3 }
					required
				/>
				<Submit>{ t("views.medications.oversight.save_review") }</Submit>
			</Stack>
		</Form>
	)
}

import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select, Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

import { RECOMMENDATION_OPTION_VALUES } from "./recommendationOptions"

export interface NoteFormProps {
	interviewId: string
}

export function NoteForm({ interviewId }: NoteFormProps) {
	const { t } = useTranslation()
	const options = RECOMMENDATION_OPTION_VALUES.map(value => ({
		value,
		label: t(`views.interviews.notes.recommendations.${value}`),
	}))

	return (
		<Form
			action={ Routes.interviewInterviewNotes(interviewId) }
			method="post"
			initialData={ { interview_note: { note: "", recommendation: "neutral" } } }
		>
			<Stack gap="sm">
				<Select name="interview_note.recommendation" label={ t("views.interviews.notes.recommendation") } options={ options } />
				<Textarea name="interview_note.note" label={ t("views.interviews.notes.note") } minRows={ 3 } required />
				<Submit>{ t("views.interviews.notes.add") }</Submit>
			</Stack>
		</Form>
	)
}

import { useTranslation } from "react-i18next"

import { DateInput, RadioGroup, Textarea } from "@/components/Inputs"

interface SubmissionAnswerFieldsProps {
	index: number
	kind: Schema.ComplianceFormItemsPersisted["kind"]
	label: string
	required: boolean
}

export function SubmissionAnswerFields({ index, kind, label, required }: SubmissionAnswerFieldsProps) {
	const { t } = useTranslation()
	const baseName = `form_submission.form_answers.${index}`

	if(kind === "boolean_check" || kind === "gate") {
		return (
			<RadioGroup
				name={ `${baseName}.check_value` }
				label={ label }
				options={ kind === "gate"
					? [
						{ label: t("views.compliance.answers.yes"), value: "pass" },
						{ label: t("views.compliance.answers.no"), value: "fail" },
					]
					: [
						{ label: t("views.compliance.answers.pass"), value: "pass" },
						{ label: t("views.compliance.answers.fail"), value: "fail" },
						{ label: t("views.compliance.answers.na"), value: "na" },
					] }
			/>
		)
	}

	if(kind === "text") {
		return (
			<Textarea
				name={ `${baseName}.text_value` }
				label={ label }
				minRows={ 2 }
				required={ required }
			/>
		)
	}

	if(kind === "date") {
		return (
			<DateInput
				name={ `${baseName}.date_value` }
				label={ label }
				required={ required }
			/>
		)
	}

	return null
}

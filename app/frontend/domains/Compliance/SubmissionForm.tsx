import { router } from "@inertiajs/react"
import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text, Title } from "@/components"
import { Form, FormConsumer, Submit, type FormConsumerState } from "@/components/Form"
import { DateInput, HiddenInput } from "@/components/Inputs"
import { EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { Routes } from "@/lib"

import { CorrectiveActionsPanel } from "./CorrectiveActionsPanel"
import { SubmissionAnswerFields } from "./SubmissionAnswerFields"

interface SubmissionFormProps {
	formSubmission: Schema.ComplianceFormSubmissionsEdit
}

type AnswerRow = {
	id: string
	form_item_id: string
	check_value: string
	text_value: string
	date_value: string
	kind: Schema.ComplianceFormItemsPersisted["kind"]
	label: string
	required: boolean
	show_when?: string
	sectionId: string
	sectionName: string
	sectionKey: string
	itemKey: string
}

function answerForItem(
	answers: Schema.ComplianceFormAnswersPersisted[],
	itemId: string,
) {
	return answers.find(answer => answer.form_item_id === itemId)
}

function getPath(data: Record<string, unknown>, path: string): unknown {
	return path.split(".").reduce<unknown>((current, segment) => {
		if(current === null || current === undefined || typeof current !== "object") return undefined
		return (current as Record<string, unknown>)[segment]
	}, data)
}

export function SubmissionForm({ formSubmission }: SubmissionFormProps) {
	const { t } = useTranslation()
	const sections = formSubmission.form_template.form_sections
	const answerRows = useMemo(() => sections.flatMap(section => (
		section.form_items.map(item => {
			const existing = answerForItem(formSubmission.form_answers, item.id)
			return {
				id: existing?.id ?? "",
				form_item_id: item.id,
				check_value: existing?.check_value ?? "",
				text_value: existing?.text_value ?? "",
				date_value: existing?.date_value ? String(existing.date_value) : "",
				kind: item.kind,
				label: item.label,
				required: item.required,
				show_when: item.show_when,
				sectionId: section.id,
				sectionName: section.name,
				sectionKey: section.key,
				itemKey: item.key,
			} satisfies AnswerRow
		})
	)), [formSubmission.form_answers, sections])

	const sectionOrder = sections.map(section => ({ id: section.id, name: section.name, key: section.key, show_when: section.show_when }))
	const [formSnapshot, setFormSnapshot] = useState<Record<string, unknown>>({})

	const handleChange = useCallback((state: FormConsumerState) => {
		setFormSnapshot(state.getFormData() as Record<string, unknown>)
	}, [])

	const gatePassBySectionKey = useMemo(() => {
		const map: Record<string, boolean> = {}
		answerRows.forEach((row, index) => {
			if(row.kind !== "gate") return
			const value = getPath(formSnapshot, `form_submission.form_answers.${index}.check_value`)
			const checkValue = typeof value === "string" ? value : row.check_value
			map[row.sectionKey] = checkValue === "pass"
		})
		return map
	}, [answerRows, formSnapshot])

	const isRowVisible = (row: AnswerRow) => {
		if(!row.show_when) return true
		return gatePassBySectionKey[row.show_when] === true
	}

	return (
		<Stack gap="lg">
			<Form
				action={ Routes.complianceFormSubmission(formSubmission.id) }
				method="put"
				initialData={ {
					form_submission: {
						inspected_on: formSubmission.inspected_on ? String(formSubmission.inspected_on) : "",
						conducted_by_id: formSubmission.conducted_by_id ?? "",
						form_answers: answerRows.map(row => ({
							id: row.id,
							form_item_id: row.form_item_id,
							check_value: row.check_value,
							text_value: row.text_value,
							date_value: row.date_value,
						})),
					},
				} }
			>
				<FormConsumer onChange={ handleChange } />
				<Stack gap="lg">
					<Group grow>
						<DateInput name="form_submission.inspected_on" label={ t("views.compliance.form.inspected_on") } required />
						<EmployeesDropdown
							name="form_submission.conducted_by_id"
							label={ t("views.compliance.form.conducted_by") }
						/>
					</Group>

					{ sectionOrder.map(section => {
						const rows = answerRows
							.map((row, index) => ({ row, index }))
							.filter(entry => entry.row.sectionId === section.id)
							.filter(entry => entry.row.kind === "gate" || isRowVisible(entry.row))

						if(rows.length === 0) return null

						return (
							<Stack key={ section.id } gap="sm">
								<Title order={ 4 }>{ section.name }</Title>
								{ rows.map(({ row, index }) => (
									<Stack key={ row.form_item_id } gap="xs">
										{ row.id !== "" && (
											<HiddenInput
												name={ `form_submission.form_answers.${index}.id` }
												defaultValue={ row.id }
											/>
										) }
										<HiddenInput
											name={ `form_submission.form_answers.${index}.form_item_id` }
											defaultValue={ row.form_item_id }
										/>
										<SubmissionAnswerFields
											index={ index }
											kind={ row.kind }
											label={ row.label }
											required={ row.required }
										/>
									</Stack>
								)) }
							</Stack>
						)
					}) }

					<Group>
						<Submit>{ t("views.compliance.form.save_draft") }</Submit>
						<Button
							variant="filled"
							onClick={ () => router.post(Routes.submitComplianceFormSubmission(formSubmission.id)) }
						>
							{ t("views.compliance.form.submit") }
						</Button>
					</Group>
					{ formSubmission.form_answers.some(answer => answer.check_value === "fail") && (
						<Text size="sm" c="dimmed">
							{ t("views.compliance.form.fail_hint") }
						</Text>
					) }
				</Stack>
			</Form>

			<CorrectiveActionsPanel formSubmission={ formSubmission } canEdit={ true } />
		</Stack>
	)
}

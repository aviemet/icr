import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, Stack, Text, Title } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { DefinitionItem, DefinitionList, MetricLine, MetricTile } from "@/features"
import { Routes } from "@/lib"

import { CorrectiveActionsPanel } from "./CorrectiveActionsPanel"

interface SubmissionShowProps {
	formSubmission: Schema.ComplianceFormSubmissionsShow
	canEdit: boolean
	canClose: boolean
}

function answerLookup(formSubmission: Schema.ComplianceFormSubmissionsShow) {
	return new Map(formSubmission.form_answers.map(answer => [answer.form_item_id, answer]))
}

export function SubmissionShow({ formSubmission, canEdit, canClose }: SubmissionShowProps) {
	const { t } = useTranslation()
	const answers = answerLookup(formSubmission)

	const formatAnswer = (answer: Schema.ComplianceFormAnswersPersisted | undefined, kind: string) => {
		if(!answer) return "-"
		if(kind === "text") return answer.text_value || "-"
		if(kind === "date") return answer.date_value ? String(answer.date_value) : "-"
		if(answer.check_value === "pass") return kind === "gate" ? t("views.compliance.answers.yes") : t("views.compliance.answers.pass")
		if(answer.check_value === "fail") return kind === "gate" ? t("views.compliance.answers.no") : t("views.compliance.answers.fail")
		if(answer.check_value === "na") return t("views.compliance.answers.na")
		return "-"
	}

	return (
		<Stack gap="lg">
			<Group justify="space-between" align="center">
				<Title order={ 2 }>{ formSubmission.form_template.name }</Title>
				<Group gap="xs">
					{ canEdit && formSubmission.status === "draft" && (
						<Link as="button" href={ Routes.editComplianceFormSubmission(formSubmission.id) } buttonProps={ { variant: "light" } }>
							{ t("views.compliance.show.continue") }
						</Link>
					) }
					{ canClose && formSubmission.status === "submitted" && (
						<Button
							variant="filled"
							onClick={ () => router.post(Routes.closeComplianceFormSubmission(formSubmission.id)) }
						>
							{ t("views.compliance.show.close") }
						</Button>
					) }
				</Group>
			</Group>

			<MetricTile title={ t("views.compliance.show.inspection") }>
				<MetricLine label={ t("views.compliance.show.subject") } value={ formSubmission.subject_label } />
				<MetricLine label={ t("views.compliance.show.status") } value={ formSubmission.status } />
				<MetricLine
					label={ t("views.compliance.show.inspected") }
					value={ formSubmission.inspected_on
						? <DateTimeFormatter>{ formSubmission.inspected_on }</DateTimeFormatter>
						: "-" }
				/>
				<MetricLine
					label={ t("views.compliance.show.due") }
					value={ formSubmission.due_on
						? <DateTimeFormatter>{ formSubmission.due_on }</DateTimeFormatter>
						: "-" }
				/>
				<MetricLine
					label={ t("views.compliance.show.conducted_by") }
					value={ formSubmission.conducted_by?.person?.name || "-" }
				/>
			</MetricTile>

			{ formSubmission.form_template.form_sections.map(section => (
				<Stack key={ section.id } gap="sm">
					<Title order={ 4 }>{ section.name }</Title>
					<DefinitionList>
						{ section.form_items.map(item => (
							<DefinitionItem
								key={ item.id }
								label={ item.label }
								value={ formatAnswer(answers.get(item.id), item.kind) }
								fullWidth
							/>
						)) }
					</DefinitionList>
				</Stack>
			)) }

			<CorrectiveActionsPanel formSubmission={ formSubmission } canEdit={ canEdit && formSubmission.status !== "closed" } />

			{ formSubmission.client?.slug && (
				<Text size="sm">
					<Link href={ Routes.client(formSubmission.client.slug, { tab: "compliance" }) }>
						{ t("views.compliance.show.back_to_client") }
					</Link>
				</Text>
			) }
		</Stack>
	)
}

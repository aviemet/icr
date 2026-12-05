import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateInput, Textarea } from "@/components/Inputs"
import { IncidentReportsDropdown } from "@/components/Inputs/Dropdowns"
import { CollectionAddModal, CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"

interface CorrectiveActionsPanelProps {
	formSubmission: Schema.ComplianceFormSubmissionsShow | Schema.ComplianceFormSubmissionsEdit
	canEdit: boolean
}

export function CorrectiveActionsPanel({ formSubmission, canEdit }: CorrectiveActionsPanelProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.compliance.corrective_actions.title") }
			count={ formSubmission.corrective_actions.length }
			emptyLabel={ t("views.compliance.corrective_actions.empty") }
			actions={ canEdit
				? (
					<CollectionAddModal canUpdate={ canEdit } label={ t("views.compliance.corrective_actions.add") }>
						<Form
							action={ Routes.complianceFormSubmissionCorrectiveActions(formSubmission.id) }
							method="post"
							initialData={ {
								corrective_action: {
									description: "",
									root_cause: "",
									remedy: "",
									due_on: "",
									incident_report_id: "",
								},
							} }
						>
							<Stack gap="sm">
								<Textarea name="corrective_action.description" label={ t("views.compliance.corrective_actions.description") } required minRows={ 2 } />
								<Textarea name="corrective_action.root_cause" label={ t("views.compliance.corrective_actions.root_cause") } minRows={ 2 } />
								<Textarea name="corrective_action.remedy" label={ t("views.compliance.corrective_actions.remedy") } minRows={ 2 } />
								<DateInput name="corrective_action.due_on" label={ t("views.compliance.corrective_actions.due") } />
								<IncidentReportsDropdown
									name="corrective_action.incident_report_id"
									label={ t("views.compliance.corrective_actions.incident_report") }
								/>
								<Submit>{ t("views.compliance.corrective_actions.add") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				)
				: undefined }
		>
			{ formSubmission.corrective_actions.map(action => (
				<RecordRow
					key={ action.id }
					title={ action.description }
					meta={ action.closed_at
						? t("views.compliance.corrective_actions.closed")
						: (action.due_on
							? t("views.compliance.corrective_actions.due_on", { date: String(action.due_on) })
							: t("views.compliance.corrective_actions.open")) }
					actions={ canEdit && !action.closed_at
						? (
							<Button
								size="xs"
								variant="light"
								onClick={ () => router.post(Routes.closeComplianceFormSubmissionCorrectiveAction(formSubmission.id, action.id)) }
							>
								{ t("views.compliance.corrective_actions.close") }
							</Button>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}

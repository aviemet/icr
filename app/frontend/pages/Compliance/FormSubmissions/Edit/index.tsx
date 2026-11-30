import { useTranslation } from "react-i18next"

import { Page, Section, Stack, Title } from "@/components"
import { SubmissionForm } from "@/domains/Compliance"
import { Routes } from "@/lib"

interface ComplianceFormSubmissionEditProps {
	form_submission: Schema.ComplianceFormSubmissionsEdit
}

export default function ComplianceFormSubmissionEdit({ form_submission }: ComplianceFormSubmissionEditProps) {
	const { t } = useTranslation()

	return (
		<Page
			title={ t("views.compliance.edit.title", { name: form_submission.form_template.name }) }
			breadcrumbs={ [
				{ title: t("views.compliance.title"), href: Routes.complianceFormSubmissions() },
				{ title: form_submission.subject_label, href: Routes.complianceFormSubmission(form_submission.id) },
				{ title: t("views.compliance.edit.breadcrumb") },
			] }
		>
			<Section variant="panel">
				<Stack gap="md">
					<Title order={ 2 }>{ form_submission.form_template.name }</Title>
					<SubmissionForm formSubmission={ form_submission } />
				</Stack>
			</Section>
		</Page>
	)
}

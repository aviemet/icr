import { useTranslation } from "react-i18next"

import { SubmissionForm } from "@/domains/Compliance"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface ComplianceFormSubmissionEditProps {
	form_submission: Schema.ComplianceFormSubmissionsEdit
}

export default function ComplianceFormSubmissionEdit({ form_submission }: ComplianceFormSubmissionEditProps) {
	const { t } = useTranslation()

	return (
		<RecordFormPage
			title={ t("views.compliance.edit.title", { name: form_submission.form_template.name }) }
			breadcrumbs={ [
				{ title: t("views.compliance.title"), href: Routes.complianceFormSubmissions() },
				{ title: form_submission.subject_label, href: Routes.complianceFormSubmission(form_submission.id) },
				{ title: t("views.compliance.edit.breadcrumb") },
			] }
		>
			<SubmissionForm formSubmission={ form_submission } />
		</RecordFormPage>
	)
}

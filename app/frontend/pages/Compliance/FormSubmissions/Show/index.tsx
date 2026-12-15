import { useTranslation } from "react-i18next"

import { SubmissionShow } from "@/domains/Compliance"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface ComplianceFormSubmissionShowProps {
	form_submission: Schema.ComplianceFormSubmissionsShow
}

export default function ComplianceFormSubmissionShow({ form_submission }: ComplianceFormSubmissionShowProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()

	return (
		<RecordFormPage
			title={ form_submission.form_template.name }
			breadcrumbs={ [
				{ title: t("views.compliance.title"), href: Routes.complianceFormSubmissions() },
				{ title: form_submission.subject_label },
			] }
		>
			<SubmissionShow
				formSubmission={ form_submission }
				canEdit={ can("compliance/form_submissions", "update") }
				canClose={ can("compliance/form_submissions", "close") }
			/>
		</RecordFormPage>
	)
}

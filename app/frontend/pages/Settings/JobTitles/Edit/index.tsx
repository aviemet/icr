import { JobTitleForm, type JobTitleFormProps } from "@/domains/Settings/JobTitles/Form"
import { RecordFormPage } from "@/features"
import { Routes, withLayout } from "@/lib"

interface EditJobTitleProps {
	job_title: Schema.EmployeeJobTitlesEdit
	permissions: NonNullable<JobTitleFormProps["permissions"]>
}

const EditJobTitle = ({ job_title, permissions }: EditJobTitleProps) => {
	const title = `Edit ${String(job_title.name || "Job Title")}`

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: "Job Titles", href: Routes.settingsJobTitles() },
				{ title: "Job Title", href: Routes.settingsJobTitle(String(job_title.slug)) },
				{ title },
			] }
		>
			<JobTitleForm
				method="put"
				to={ Routes.settingsJobTitle(String(job_title.slug)) }
				job_title={ job_title }
				permissions={ permissions }
			/>
		</RecordFormPage>
	)
}

export default withLayout(EditJobTitle, "settings")

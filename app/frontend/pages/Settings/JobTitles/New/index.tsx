import { JobTitleForm, type JobTitleFormProps } from "@/domains/Settings/JobTitles/Form"
import { RecordFormPage } from "@/features"
import { Routes, withLayout } from "@/lib"

interface NewJobTitleProps {
	job_title: Schema.EmployeeJobTitlesFormData
	permissions: NonNullable<JobTitleFormProps["permissions"]>
}

const NewJobTitle = ({ job_title, permissions }: NewJobTitleProps) => {
	const title = "New Job Title"

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: "Job Titles", href: Routes.settingsJobTitles() },
				{ title: "New Job Title" },
			] }
		>
			<JobTitleForm
				to={ Routes.settingsJobTitles() }
				job_title={ job_title }
				permissions={ permissions }
			/>
		</RecordFormPage>
	)
}

export default withLayout(NewJobTitle, "settings")

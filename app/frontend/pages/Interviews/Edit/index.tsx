import { useTranslation } from "react-i18next"

import { EmployeeInterviewForm } from "@/domains/Interviews/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"


interface EditEmployeeInterviewProps {
	employee_interview: Schema.EmployeeInterviewsEdit
}

const EditEmployeeInterview = ({ employee_interview }: EditEmployeeInterviewProps) => {
	const { t } = useTranslation()
	const title = t("views.interviews.edit.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.interviews.index.title"), href: Routes.interviews() },
				{ title: t("views.interviews.show.title"), href: Routes.interview(employee_interview.id) },
				{ title },
			] }
		>
			<EmployeeInterviewForm
				method="put"
				to={ Routes.interview(employee_interview.id) }
				employee_interview={ employee_interview }
			/>
		</RecordFormPage>
	)
}

export default EditEmployeeInterview

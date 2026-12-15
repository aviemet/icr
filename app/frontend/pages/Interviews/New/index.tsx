import { useTranslation } from "react-i18next"

import { EmployeeInterviewForm } from "@/domains/Interviews/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"


interface NewEmployeeInterviewProps {
	employee_interview: Schema.EmployeeInterviewsFormData
}

const NewEmployeeInterview = ({ ...data }: NewEmployeeInterviewProps) => {
	const { t } = useTranslation()
	const title = t("views.interviews.new.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.interviews.index.title"), href: Routes.interviews() },
				{ title: t("views.interviews.new.title") },
			] }
		>
			<EmployeeInterviewForm
				to={ Routes.interviews() }
				{ ...data }
			/>
		</RecordFormPage>
	)
}

export default NewEmployeeInterview

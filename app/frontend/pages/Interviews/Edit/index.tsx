import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { EmployeeInterviewForm } from "@/domains/Interviews/Form"
import { Routes } from "@/lib"


interface EditEmployeeInterviewProps {
	employee_interview: Schema.EmployeeInterviewsEdit
}

const EditEmployeeInterview = ({ employee_interview }: EditEmployeeInterviewProps) => {
	const { t } = useTranslation()
	const title = t("views.interviews.edit.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.interviews.index.title"), href: Routes.interviews() },
			{ title: t("views.interviews.show.title"), href: Routes.interview(employee_interview.id) },
			{ title, href: window.location.href },
		] }>
			<Section>
				<Title>{ title }</Title>

				<EmployeeInterviewForm
					method="put"
					to={ Routes.interview(employee_interview.id) }
					employee_interview={ employee_interview }
				/>
			</Section>
		</Page>
	)
}

export default EditEmployeeInterview

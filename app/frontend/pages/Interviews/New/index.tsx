import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { EmployeeInterviewForm } from "@/domains/Interviews/Form"
import { Routes } from "@/lib"


interface NewEmployeeInterviewProps {
	employee_interview: Schema.EmployeeInterviewsFormData
}

const NewEmployeeInterview = ({ ...data }: NewEmployeeInterviewProps) => {
	const { t } = useTranslation()
	const title = t("views.interviews.new.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.interviews.index.title"), href: Routes.interviews() },
			{ title: t("views.interviews.new.title"), href: window.location.href },
		] }>

			<Section>
				<Title>{ title }</Title>

				<EmployeeInterviewForm
					to={ Routes.interviews() }
					{ ...data }
				/>
			</Section>

		</Page>
	)
}

export default NewEmployeeInterview

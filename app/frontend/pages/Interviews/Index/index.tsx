import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { EmployeeInterviewTable, type EmployeeInterviewTableRecord } from "@/domains/Interviews/Table"
import { IndexPageTemplate } from "@/features"
import { Routes } from "@/lib"


interface EmployeeInterviewIndexProps {
	employee_interviews: EmployeeInterviewTableRecord[]
	pagination: Schema.Pagination
}

const EmployeeInterviewsIndex = ({ employee_interviews, pagination }: EmployeeInterviewIndexProps) => {
	const { t } = useTranslation()

	return (
		<IndexPageTemplate
			title={ t("views.interviews.index.title") }
			model="employee_interviews"
			pagination={ pagination }
			deleteRoute={ Routes.interviews() }
			actions={ [
				{ label: t("views.interviews.index.new"), href: Routes.newInterview(), icon: <NewIcon /> },
			] }
		>
			<EmployeeInterviewTable records={ employee_interviews } model="employee_interviews" />
		</IndexPageTemplate>
	)
}

export default EmployeeInterviewsIndex

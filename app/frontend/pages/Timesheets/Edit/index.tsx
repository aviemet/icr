import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { TimesheetForm } from "@/domains/TimeSheets/Form"
import { Routes } from "@/lib"


interface EditTimesheetProps {
	timesheet: Schema.TimesheetsEdit
}

const EditTimesheet = ({ timesheet }: EditTimesheetProps) => {
	const { t } = useTranslation()
	const title = t("views.timesheets.edit.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.timesheets.payroll"), href: Routes.payrollPeriods() },
			{ title: t("views.timesheets.show.title"), href: Routes.timesheet(timesheet.id) },
			{ title, href: window.location.href },
		] }>
			<Section>
				<Title>{ title }</Title>

				<TimesheetForm
					method="put"
					to={ Routes.timesheets() }
					timesheet={ timesheet }
				/>
			</Section>
		</Page>
	)
}

export default EditTimesheet

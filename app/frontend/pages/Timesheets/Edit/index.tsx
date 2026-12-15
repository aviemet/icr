import { useTranslation } from "react-i18next"

import { TimesheetForm } from "@/domains/TimeSheets/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"


interface EditTimesheetProps {
	timesheet: Schema.TimesheetsEdit
}

const EditTimesheet = ({ timesheet }: EditTimesheetProps) => {
	const { t } = useTranslation()
	const title = t("views.timesheets.edit.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.timesheets.payroll"), href: Routes.payrollPeriods() },
				{ title: t("views.timesheets.show.title"), href: Routes.timesheet(timesheet.id) },
				{ title },
			] }
		>
			<TimesheetForm
				method="put"
				to={ Routes.timesheets() }
				timesheet={ timesheet }
			/>
		</RecordFormPage>
	)
}

export default EditTimesheet

import { TimesheetForm } from "@/domains/TimeSheets/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface NewTimesheetProps {
	timesheet: Schema.TimesheetsFormData
}

const NewTimesheet = ({ ...data }: NewTimesheetProps) => {
	const title = "New Timesheet"

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: "Payroll", href: Routes.payrollPeriods() },
				{ title: "New Timesheet" },
			] }
		>
			<TimesheetForm
				to={ Routes.timesheets() }
				{ ...data }
			/>
		</RecordFormPage>
	)
}

export default NewTimesheet

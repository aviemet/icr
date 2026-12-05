import { router } from "@inertiajs/react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Stack } from "@/components"
import { DateTimeInput, Select, TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface AdjustmentFormProps {
	payPeriodSlug: string
	employees: Schema.EmployeesPersisted[]
	timesheetIdsByEmployee: Record<string, string>
}

export function AdjustmentForm({ payPeriodSlug, employees, timesheetIdsByEmployee }: AdjustmentFormProps) {
	const { t } = useTranslation()
	const [reason, setReason] = useState("")
	const [employeeId, setEmployeeId] = useState<string | null>(null)
	const [approvedAt, setApprovedAt] = useState<string | undefined>()
	const [processing, setProcessing] = useState(false)
	const timesheetOptions = useMemo(() => employees
		.filter(employee => timesheetIdsByEmployee[employee.id])
		.map(employee => ({
			value: employee.id,
			label: employee.full_name || employee.name,
		})), [employees, timesheetIdsByEmployee])
	const timesheetId = employeeId ? timesheetIdsByEmployee[employeeId] : undefined

	const handleSubmit = () => {
		if(!reason.trim() || !timesheetId || !approvedAt) return

		setProcessing(true)
		router.post(
			Routes.adjustmentsPeriod(payPeriodSlug),
			{
				reason,
				employee_id: employeeId || undefined,
				timesheet_id: timesheetId,
				change_set: {
					approved_at: approvedAt,
				},
			},
			{
				onFinish: () => setProcessing(false),
			},
		)
	}

	return (
		<Stack gap="sm" maw={ 480 }>
			<TextInput
				label={ t("views.pay_periods.show.adjustment_reason") }
				value={ reason }
				onChange={ event => setReason(event.currentTarget.value) }
				required
			/>
			<Select
				label={ t("views.pay_periods.show.adjustment_timesheet_id") }
				value={ employeeId }
				onChange={ setEmployeeId }
				options={ timesheetOptions }
				searchable
				clearable
				required
			/>
			<DateTimeInput
				label={ t("views.pay_periods.show.adjustment_approved_at") }
				name="approved_at"
				value={ approvedAt }
				onChange={ value => setApprovedAt(value || undefined) }
				required
			/>
			<Button onClick={ handleSubmit } loading={ processing } disabled={ !reason.trim() || !timesheetId || !approvedAt }>
				{ t("views.pay_periods.show.adjustment_submit") }
			</Button>
		</Stack>
	)
}

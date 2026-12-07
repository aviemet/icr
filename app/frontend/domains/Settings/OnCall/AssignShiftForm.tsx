import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { useCalendarContext } from "@/components/Calendar"
import { Form, Submit } from "@/components/Form"
import { Select, TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

import { type OnCallSettingsPanel } from "./settingsPanel"
import { ShiftWindowFields } from "./ShiftWindowFields"

interface AssignShiftFormProps {
	startsAt: string | Date
	endsAt: string | Date
	eligibleEmployees: OnCallSettingsPanel["eligible_employees"]
}

type AssignShiftFormData = {
	shift: {
		employee_id: string
		starts_at: string
		ends_at: string
		reason: string
	}
}

export function AssignShiftForm({ startsAt, endsAt, eligibleEmployees }: AssignShiftFormProps) {
	const { t } = useTranslation()
	const { closePopover } = useCalendarContext()

	return (
		<Form<AssignShiftFormData>
			action={ Routes.settingsOnCallShifts() }
			method="post"
			onSuccess={ closePopover }
			initialData={ {
				shift: {
					employee_id: "",
					starts_at: dayjs(startsAt).toISOString(),
					ends_at: dayjs(endsAt).toISOString(),
					reason: "",
				},
			} }
		>
			<Stack gap="sm">
				<Select
					name="shift.employee_id"
					label={ t("views.on_call.settings.schedule.assign_to") }
					options={ eligibleEmployees.map(employee => ({ value: employee.id, label: employee.name })) }
					comboboxProps={ { withinPortal: false } }
					required
				/>
				<ShiftWindowFields />
				<TextInput name="shift.reason" label={ t("views.on_call.settings.schedule.reason") } />
				<Submit>{ t("views.on_call.settings.schedule.assign") }</Submit>
			</Stack>
		</Form>
	)
}

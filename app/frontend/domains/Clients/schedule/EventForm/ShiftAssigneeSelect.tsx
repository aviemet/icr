import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { useFormField } from "@/components/Form"
import { HiddenInput, Select } from "@/components/Inputs"

import {
	assigneeIdsFromValue,
	shiftAssigneeOptions,
	shiftAssigneeValue,
	type ShiftAssigneeClient,
	type ShiftAssigneePerson,
} from "./shiftAssigneeOptions"

interface ShiftAssigneeSelectProps {
	client: ShiftAssigneeClient
	directors?: ShiftAssigneePerson[]
	currentEmployee?: ShiftAssigneePerson | null
	includeNaturalSupport?: boolean
}

export function ShiftAssigneeSelect({
	client,
	directors = [],
	currentEmployee,
	includeNaturalSupport = true,
}: ShiftAssigneeSelectProps) {
	const { t } = useTranslation()
	const [employeeId, setEmployeeId] = useFormField("calendar_event.shift.employee_id")
	const [supportContactId, setSupportContactId] = useFormField("calendar_event.shift.support_contact_id")
	const employeeIdValue = typeof employeeId === "string" ? employeeId : ""
	const supportContactIdValue = typeof supportContactId === "string" ? supportContactId : ""

	const options = useMemo(() => {
		const grouped = shiftAssigneeOptions({
			client: includeNaturalSupport ? client : { ...client, support_contacts: [] },
			directors,
			currentEmployee,
			labels: {
				attendants: t("views.clients.schedule.event_form.assignee_groups.attendants"),
				backups: t("views.clients.schedule.event_form.assignee_groups.backups"),
				facilitator: t("views.clients.schedule.event_form.assignee_groups.facilitator"),
				directors: t("views.clients.schedule.event_form.assignee_groups.directors"),
				naturalSupport: t("views.clients.schedule.event_form.assignee_groups.natural_support"),
			},
		})

		return grouped.map(entry => {
			if("items" in entry) {
				return {
					group: entry.group,
					items: entry.items.map(item => ({ value: item.value, label: item.label })),
				}
			}
			return { value: entry.value, label: entry.label }
		})
	}, [client, currentEmployee, directors, includeNaturalSupport, t])

	const selectedValue = shiftAssigneeValue(employeeIdValue, supportContactIdValue)

	return (
		<>
			<HiddenInput name="calendar_event.shift.employee_id" value={ employeeIdValue } />
			<HiddenInput name="calendar_event.shift.support_contact_id" value={ supportContactIdValue } />
			<Select
				label={ t("views.clients.schedule.event_form.employee") }
				name="calendar_event.shift.assignee"
				options={ options }
				value={ selectedValue }
				required
				clearable={ false }
				searchable
				comboboxProps={ { withinPortal: false } }
				onChange={ (nextValue) => {
					const ids = assigneeIdsFromValue(nextValue)
					setEmployeeId(ids.employeeId)
					setSupportContactId(ids.supportContactId)
				} }
			/>
		</>
	)
}

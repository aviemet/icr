import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { useFormField } from "@/components/Form"
import { Select } from "@/components/Inputs"

import {
	assigneeIdsFromValue,
	shiftAssigneeOptions,
	shiftAssigneeValue,
	type ShiftAssigneeClient,
	type ShiftAssigneePerson,
} from "./shiftAssigneeOptions"

interface ShiftAssigneeSelectProps {
	client: ShiftAssigneeClient | ShiftAssigneeClient[]
	directors?: ShiftAssigneePerson[]
	currentEmployee?: ShiftAssigneePerson | null
	includeNaturalSupport?: boolean
}

function withoutSupportContacts(client: ShiftAssigneeClient | ShiftAssigneeClient[]) {
	if(Array.isArray(client)) return client.map(source => ({ ...source, support_contacts: [] }))
	return { ...client, support_contacts: [] }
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
			client: includeNaturalSupport ? client : withoutSupportContacts(client),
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
		<Select
			label={ t("views.clients.schedule.event_form.employee") }
			id="calendar_event.shift.assignee"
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
	)
}

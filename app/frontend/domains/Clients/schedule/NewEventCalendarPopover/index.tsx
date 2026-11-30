import dayjs from "dayjs"
import { isEmpty } from "es-toolkit/compat"
import { useCallback, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"

import { BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { EventForm, type EventData } from "@/domains/Clients/schedule/EventForm"
import { useGetEmployeesAsOptions } from "@/queries/employees"

interface ScheduleResources {
	[key: string]: object
	employee: Partial<Schema.Employee>
	client: Schema.ClientsShow
}

interface EventCalendarPopoverProps {
	client: Schema.ClientsShow
	selectedDate: Date
}

export function EventCalendarPopover({ client, selectedDate }: EventCalendarPopoverProps) {
	const { t } = useTranslation()
	const { upsertDraftEvent, patchDraftEvent, removeDraftEvent, closePopover } = useCalendarContext()
	const draftIdRef = useRef<string>(crypto.randomUUID())
	const { data: employees = [] } = useGetEmployeesAsOptions({ enabled: true })
	const newShiftTitle = t("views.clients.schedule.new_shift")

	const handleFormChange = useCallback((data: EventData) => {
		const calendarEvent = data.calendar_event
		const startsAt = calendarEvent?.starts_at
		const endsAt = calendarEvent?.ends_at
		const employeeId = calendarEvent?.shift?.employee_id

		const draftId = draftIdRef.current
		const patchData: Partial<BaseCalendarEvent<ScheduleResources>> = {}

		if(!isEmpty(startsAt)) {
			patchData.start = dayjs(startsAt).toDate()
		}

		if(!isEmpty(endsAt)) {
			patchData.end = dayjs(endsAt).toDate()
		}

		if(employeeId !== undefined) {
			const selectedEmployee = employees.find(employee => String(employee.id) === employeeId)

			if(selectedEmployee) {
				patchData.resources = { employee: selectedEmployee, client }
				patchData.color = selectedEmployee.color || undefined
				patchData.title = selectedEmployee.name || newShiftTitle
			} else {
				patchData.resources = { employee: {}, client }
				patchData.color = undefined
				patchData.title = newShiftTitle
			}
		}

		if(Object.keys(patchData).length > 0) {
			patchDraftEvent(draftId, patchData)
		}
	}, [client, employees, newShiftTitle, patchDraftEvent])

	useEffect(() => {
		const draftId = draftIdRef.current

		upsertDraftEvent({
			id: draftId,
			title: newShiftTitle,
			start: selectedDate,
			end: dayjs(selectedDate).add(8, "hours").toDate(),
			allDay: false,
			resources: { client },
		})

		return () => {
			removeDraftEvent(draftId)
		}
	}, [client, newShiftTitle, removeDraftEvent, selectedDate, upsertDraftEvent])

	return (
		<EventForm
			client={ client }
			selectedDate={ selectedDate }
			onChange={ handleFormChange }
			onSuccess={ () => {
				removeDraftEvent(draftIdRef.current)
				closePopover()
			} }
		/>
	)
}

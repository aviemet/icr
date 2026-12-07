import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import {
	Calendar,
	Group,
	Page,
	Title,
} from "@/components"
import { Breadcrumb } from "@/components/Breadcrumbs"
import { BaseCalendarEvent, EventResources } from "@/components/Calendar"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import {
	scheduleEventBase,
	scheduleEventResourceFields,
	scheduleEventTitle,
	type ScheduleEventResourceFields,
	SchedulePage,
	useSpecialEventAdornments,
} from "@/features/CalendarSchedule"
import { Routes } from "@/lib"
import { useCalendarScheduleQueryInitialData, useCalendarUrlState } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetEmployeeSchedules } from "@/queries/employees"

interface ScheduleProps {
	employee: Schema.EmployeesShow
	schedules: Schema.CalendarEventsEmployee[]
}

const DEFAULT_EVENT_COLOR = "#94a3b8"

type ScheduleResources = Record<string, object> & ScheduleEventResourceFields & {
	employee?: Schema.EmployeesPersisted
	client?: Schema.ClientsPersisted
}

function isScheduleResources(resources: EventResources | undefined): resources is ScheduleResources {
	return resources !== undefined && "client" in resources
}

const Schedule = ({ employee, schedules: initialSchedules }: ScheduleProps) => {
	const { t } = useTranslation()

	const formatEventTitle = useEventTitleFormatter()
	const specialAdornments = useSpecialEventAdornments()
	const {
		location,
		userTimezone,
		calendarDate,
		calendarView,
		scheduleQueryParams,
		handleNavigate,
		handleViewChange,
	} = useCalendarUrlState()

	const scheduleQueryInitialData = useCalendarScheduleQueryInitialData(
		`employees/${employee.slug}/schedule`,
		location.params,
		calendarDate,
		calendarView,
		userTimezone,
		initialSchedules,
	)

	const { data } = useGetEmployeeSchedules({
		slug: employee.slug,
		...scheduleQueryParams,
	}, {
		initialData: scheduleQueryInitialData,
		refetchOnWindowFocus: false,
	})

	const processedSchedules = useMemo((): BaseCalendarEvent<ScheduleResources>[] => {
		if(!data) return []
		return data.map((event) => {
			const client = event.clients?.[0]
			const resources: ScheduleResources = scheduleEventResourceFields(event)
			if(client) resources.client = client
			return {
				...scheduleEventBase(event, specialAdornments.nonShift),
				title: client ? (client.full_name || client.name) : (event.name ?? ""),
				color: client?.color ?? DEFAULT_EVENT_COLOR,
				resources,
			}
		})
	}, [specialAdornments.nonShift, data])

	const breadcrumbs: Breadcrumb[] = [
		{ title: "Employees", href: Routes.employees() },
		{ title: employee.full_name, href: Routes.employee(employee.slug) },
		{ title: "Schedule" },
	]

	return (
		<Page width="full" title={ `${employee.full_name} Schedule` } breadcrumbs={ breadcrumbs }>
			<SchedulePage>
				<Group justify="space-between">
					<Title>{ t("views.employees.schedule.title", { name: employee?.name }) }</Title>
				</Group>

				<Calendar
					defaultDate={ calendarDate }
					defaultView={ calendarView }
					events={ processedSchedules }
					onNavigate={ handleNavigate }
					onViewChange={ handleViewChange }
					defaultTitleBuilder={ (event) => {
						const client = isScheduleResources(event.resources) ? event.resources.client : undefined
						return scheduleEventTitle(formatEventTitle, event, undefined, client)
					} }
					popoverContent={ {
						event: (event: BaseCalendarEvent, localizer: CalendarLocalizer) => <EventPopoverContent event={ event } localizer={ localizer } primaryResource="client" />,
					} satisfies Partial<PopoverContentMap> }
				/>
			</SchedulePage>
		</Page>
	)
}

export default Schedule

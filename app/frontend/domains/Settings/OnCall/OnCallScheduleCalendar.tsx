import dayjs from "dayjs"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Calendar } from "@/components"
import { type PopoverContentMap } from "@/components/Calendar/components/CalendarPopover"
import { VIEWS } from "@/components/Calendar/views"
import { parseTimeString } from "@/lib/dates"

import { AssignPopoverContent } from "./AssignPopoverContent"
import { buildOnCallCalendarEvents } from "./buildOnCallCalendarEvents"
import { buildOnCallGaps } from "./buildOnCallGaps"
import { type OnCallSettingsPanel } from "./settingsPanel"
import { ShiftInfoContent } from "./ShiftInfoContent"
import { ShiftPopoverContent } from "./ShiftPopoverContent"

interface OnCallScheduleCalendarProps {
	periods: Schema.OnCallPeriod[]
	eligibleEmployees?: OnCallSettingsPanel["eligible_employees"]
	handoffTime: string
	readOnly?: boolean
}

const CALENDAR_VIEWS = [VIEWS.month] as const
const DISPLAY_STRATEGIES = { month: "span" } as const

function handoffOnDate(date: Date, handoffTime: string): Date {
	const parts = parseTimeString(handoffTime) ?? { hour: 0, minute: 0 }
	return dayjs(date).hour(parts.hour).minute(parts.minute).second(0).millisecond(0).toDate()
}

export function OnCallScheduleCalendar({
	periods,
	eligibleEmployees = [],
	handoffTime,
	readOnly = false,
}: OnCallScheduleCalendarProps) {
	const { t } = useTranslation()
	const assignedLabel = t("views.on_call.settings.schedule.assigned_label")
	const unassignedLabel = t("views.on_call.settings.schedule.unassigned")

	const events = useMemo(
		() => buildOnCallCalendarEvents(periods, { assignedLabel, unassignedLabel }),
		[periods, assignedLabel, unassignedLabel],
	)

	const periodsById = useMemo(
		() => new Map(periods.map(period => [period.id, period])),
		[periods],
	)

	const gapsById = useMemo(
		() => new Map(buildOnCallGaps(periods).map(gap => [gap.id, gap])),
		[periods],
	)

	const popoverContent: Partial<PopoverContentMap> = readOnly
		? {
			event: (event, localizer) => {
				const period = periodsById.get(String(event.id))
				if(!period) return null

				return (
					<ShiftInfoContent
						localizer={ localizer }
						period={ period }
						assignedLabel={ assignedLabel }
					/>
				)
			},
		}
		: {
			event: (event, localizer) => {
				const period = periodsById.get(String(event.id))
				if(period) {
					return (
						<ShiftPopoverContent
							localizer={ localizer }
							period={ period }
							eligibleEmployees={ eligibleEmployees }
						/>
					)
				}

				const gap = gapsById.get(String(event.id))
				if(!gap) return null

				return (
					<AssignPopoverContent
						title={ unassignedLabel }
						hint={ t("views.on_call.settings.schedule.unassigned_hint") }
						startsAt={ gap.startsAt }
						endsAt={ gap.endsAt }
						eligibleEmployees={ eligibleEmployees }
					/>
				)
			},
			background: ({ date }) => (
				<AssignPopoverContent
					title={ t("views.on_call.settings.schedule.assign") }
					startsAt={ handoffOnDate(date, handoffTime) }
					endsAt={ handoffOnDate(dayjs(date).add(1, "day").toDate(), handoffTime) }
					eligibleEmployees={ eligibleEmployees }
				/>
			),
		}

	return (
		<Calendar
			views={ CALENDAR_VIEWS }
			defaultView={ VIEWS.month }
			displayStrategies={ DISPLAY_STRATEGIES }
			events={ events }
			popoverContent={ popoverContent }
			showDailyTotals={ false }
			stickyWeekdays={ false }
		/>
	)
}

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
import { ShiftPopoverContent } from "./ShiftPopoverContent"
import { type OnCallSettingsPanel } from "./types"

interface OnCallScheduleCalendarProps {
	panel: OnCallSettingsPanel
	handoffTime: string
}

const CALENDAR_VIEWS = [VIEWS.month] as const
const DISPLAY_STRATEGIES = { month: "span" } as const

function handoffOnDate(date: Date, handoffTime: string): Date {
	const parts = parseTimeString(handoffTime) ?? { hour: 0, minute: 0 }
	return dayjs(date).hour(parts.hour).minute(parts.minute).second(0).millisecond(0).toDate()
}

export function OnCallScheduleCalendar({ panel, handoffTime }: OnCallScheduleCalendarProps) {
	const { t } = useTranslation()
	const assignedLabel = t("views.on_call.settings.schedule.assigned_label")
	const unassignedLabel = t("views.on_call.settings.schedule.unassigned")

	const events = useMemo(
		() => buildOnCallCalendarEvents(panel.periods, { assignedLabel, unassignedLabel }),
		[panel.periods, assignedLabel, unassignedLabel],
	)

	const periodsById = useMemo(
		() => new Map(panel.periods.map(period => [period.id, period])),
		[panel.periods],
	)

	const gapsById = useMemo(
		() => new Map(buildOnCallGaps(panel.periods).map(gap => [gap.id, gap])),
		[panel.periods],
	)

	const popoverContent: Partial<PopoverContentMap> = {
		event: (event, localizer) => {
			const period = periodsById.get(String(event.id))
			if(period) {
				return (
					<ShiftPopoverContent
						localizer={ localizer }
						period={ period }
						eligibleEmployees={ panel.eligible_employees }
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
					eligibleEmployees={ panel.eligible_employees }
				/>
			)
		},
		background: ({ date }) => (
			<AssignPopoverContent
				title={ t("views.on_call.settings.schedule.assign") }
				startsAt={ handoffOnDate(date, handoffTime) }
				endsAt={ handoffOnDate(dayjs(date).add(1, "day").toDate(), handoffTime) }
				eligibleEmployees={ panel.eligible_employees }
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

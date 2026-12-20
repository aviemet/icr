import { useTranslation } from "react-i18next"

import { CalendarIcon } from "@/components/Icons"
import { ShiftNoteButton } from "@/domains/Shifts/ShiftNoteButton"
import { MetricTile } from "@/features"
import { formatter, Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

import { ShiftList } from "./ShiftList"

interface MySchedulePanelProps {
	dashboard: Schema.DashboardStats
}

export function MySchedulePanel({ dashboard }: MySchedulePanelProps) {
	const { t } = useTranslation()
	const { auth } = usePageProps()
	const ownEmployeeSlug = auth.own_employee_slug

	if(dashboard.staffing_visible || !ownEmployeeSlug) return null

	return (
		<MetricTile
			title={ t("views.dashboard.my_schedule.title") }
			icon={ <CalendarIcon size={ 16 } /> }
		>
			<ShiftList
				shifts={ dashboard.my_shifts }
				emptyLabel={ t("views.dashboard.my_schedule.empty") }
				getKey={ (shift) => shift.shift_id }
				getHref={ (shift) => {
					const basePath = shift.client_slug
						? Routes.scheduleClient(shift.client_slug)
						: Routes.scheduleEmployee(ownEmployeeSlug)
					return `${basePath}?date=${formatter.datetime.dateUrl(shift.starts_at)}&shift_id=${shift.shift_id}`
				} }
				renderAction={ (shift) => (
					<ShiftNoteButton
						shiftId={ shift.shift_id }
						noteStatus={ shift.note_status }
						notesAllowed={ shift.shift_notes_allowed }
					/>
				) }
			/>
		</MetricTile>
	)
}

import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { type ShiftMedicationActivity } from "@/domains/Shifts/ShiftMedicationPanel"
import {
	ShiftShowBoard,
	type ShiftShowDetails,
	type ShiftShowHospitalVisit,
	type ShiftShowIncident,
	type ShiftShowOverlappingEvent,
} from "@/domains/Shifts/ShiftShowBoard"
import { Routes } from "@/lib"
import { type ShiftNoteEntry } from "@/queries/shifts"

interface ShiftShowPageProps {
	shift: ShiftShowDetails
	shift_notes: ShiftNoteEntry[]
	notes_allowed: boolean
	incidents: ShiftShowIncident[]
	hospital_visits: ShiftShowHospitalVisit[]
	overlapping_events: ShiftShowOverlappingEvent[]
	medication_activity?: ShiftMedicationActivity | null
}

export default function ShiftShowPage({
	shift,
	shift_notes,
	notes_allowed,
	incidents,
	hospital_visits,
	overlapping_events,
	medication_activity,
}: ShiftShowPageProps) {
	const { t } = useTranslation()

	const breadcrumbs = [
		...(shift.employee_slug && shift.employee_name
			? [{ title: shift.employee_name, href: Routes.scheduleEmployee(shift.employee_slug) }]
			: []),
		{ title: t("views.shifts.show.title") },
	]

	return (
		<Page title={ t("views.shifts.show.title") } breadcrumbs={ breadcrumbs }>
			<ShiftShowBoard
				shift={ shift }
				shiftNotes={ shift_notes }
				notesAllowed={ notes_allowed }
				incidents={ incidents }
				hospitalVisits={ hospital_visits }
				overlappingEvents={ overlapping_events }
				medicationActivity={ medication_activity }
			/>
		</Page>
	)
}

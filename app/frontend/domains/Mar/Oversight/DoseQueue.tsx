import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, Modal, Text } from "@/components"
import { CollectionPanel, RecordRow } from "@/features"
import { DoseStatusBadge, isDoseOverdue } from "@/features/Mar"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"

import { DoseReviewForm } from "./DoseReviewForm"
import { type DoseQueueRow } from "./oversight"

interface DoseQueueProps {
	title: string
	emptyLabel: string
	rows: DoseQueueRow[]
	reviewable: boolean
	canFileIncident: boolean
}

export function DoseQueue({ title, emptyLabel, rows, reviewable, canFileIncident }: DoseQueueProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const now = new Date()

	return (
		<CollectionPanel title={ title } count={ rows.length } emptyLabel={ emptyLabel }>
			{ rows.map(row => (
				<RecordRow
					key={ row.id }
					tone={ row.dose.escalation_level >= 3 ? "danger" : "warning" }
					title={ (
						<Group gap="xs">
							<Link href={ Routes.medPass({ client: row.client.slug }) }>{ row.client.name }</Link>
							<Text span>{ row.medication_name }</Text>
							<DoseStatusBadge status={ row.dose.status } overdue={ isDoseOverdue(row.dose, now) } />
						</Group>
					) }
					meta={ (
						<>
							<span>{ t("views.medications.mar.due_at", { time: agencyTime.dateTime(row.dose.due_at) }) }</span>
							<span>{ t(`views.medications.oversight.escalation.${row.dose.escalation_level}`) }</span>
						</>
					) }
					actions={ reviewable && (
						<Group gap="xs">
							{ canFileIncident && !row.dose.incident_report_id && (
								<Button size="xs" variant="subtle" color="red" onClick={ () => router.post(Routes.incidentMarDose(row.id)) }>
									{ t("views.medications.oversight.file_incident") }
								</Button>
							) }
							{ row.dose.incident_report_id && (
								<Link href={ Routes.incidentReport(row.dose.incident_report_id) }>{ t("views.medications.mar.incident_report") }</Link>
							) }
							<Modal
								title={ t("views.medications.oversight.review_title", { medication: row.medication_name ?? "", client: row.client.name }) }
								trigger={ <Button size="xs">{ t("views.medications.oversight.review") }</Button> }
							>
								<DoseReviewForm doseId={ row.id } />
							</Modal>
						</Group>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}

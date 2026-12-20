import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, Modal, Text } from "@/components"
import { CollectionPanel, RecordRow } from "@/features"
import { formatQuantity, type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"

import { type DiscrepancyQueueRow } from "./oversight"
import { ResolveDiscrepancyForm } from "./ResolveDiscrepancyForm"

interface DiscrepancyQueueProps {
	rows: DiscrepancyQueueRow[]
	canAdjust: boolean
	canFileIncident: boolean
	witnessOptions: Schema.EmployeesMember[]
	stepUp: StepUpState
}

export function DiscrepancyQueue({ rows, canAdjust, canFileIncident, witnessOptions, stepUp }: DiscrepancyQueueProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()

	return (
		<CollectionPanel
			title={ t("views.medications.oversight.tabs.discrepancies") }
			count={ rows.length }
			emptyLabel={ t("views.medications.oversight.empty.discrepancies") }
		>
			{ rows.map(row => (
				<RecordRow
					key={ row.id }
					tone="danger"
					title={ (
						<Group gap="xs">
							<Link href={ Routes.client(row.client.slug, { tab: "medical", section: "controlled" }) }>{ row.client.name }</Link>
							<Text span>{ row.medication_name }</Text>
							<Text span c="red" fw={ 700 }>{ formatQuantity(row.line.discrepancy, true) }</Text>
						</Group>
					) }
					meta={ (
						<>
							<span>{ t("views.medications.oversight.counted_at", { time: agencyTime.dateTime(row.counted_at) }) }</span>
							<span>{ t("views.medications.counts.counted_by", { name: row.counted_by_name, witness: row.witness_name }) }</span>
							{ row.line.explanation && <span>{ row.line.explanation }</span> }
						</>
					) }
					actions={ (
						<Group gap="xs">
							{ canFileIncident && !row.line.incident_report_id && (
								<Button size="xs" variant="subtle" color="red" onClick={ () => router.post(Routes.incidentMarCountLine(row.id)) }>
									{ t("views.medications.oversight.file_incident") }
								</Button>
							) }
							{ row.line.incident_report_id && (
								<Link href={ Routes.incidentReport(row.line.incident_report_id) }>{ t("views.medications.mar.incident_report") }</Link>
							) }
							<Modal
								title={ t("views.medications.oversight.resolve_title", { medication: row.medication_name ?? "", client: row.client.name }) }
								size="lg"
								trigger={ <Button size="xs">{ t("views.medications.oversight.resolve") }</Button> }
							>
								<ResolveDiscrepancyForm
									line={ row.line }
									canAdjust={ canAdjust }
									witnessOptions={ witnessOptions }
									stepUp={ stepUp }
								/>
							</Modal>
						</Group>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}

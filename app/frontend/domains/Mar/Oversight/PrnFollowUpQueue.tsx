import { useTranslation } from "react-i18next"

import { Button, Group, Link, Modal, Text } from "@/components"
import { FollowUpForm } from "@/domains/Mar/MedPass/FollowUpForm"
import { CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"


import { type PrnFollowUpQueueRow } from "./oversight"

interface PrnFollowUpQueueProps {
	rows: PrnFollowUpQueueRow[]
}

export function PrnFollowUpQueue({ rows }: PrnFollowUpQueueProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()

	return (
		<CollectionPanel
			title={ t("views.medications.oversight.tabs.prn_follow_ups") }
			count={ rows.length }
			emptyLabel={ t("views.medications.oversight.empty.prn_follow_ups") }
		>
			{ rows.map(row => (
				<RecordRow
					key={ row.id }
					tone="warning"
					title={ (
						<Group gap="xs">
							<Link href={ Routes.medPass({ client: row.client.slug }) }>{ row.client.name }</Link>
							<Text span>{ row.medication_name }</Text>
						</Group>
					) }
					meta={ (
						<>
							<span>{ t("views.medications.recorded_by", {
								time: agencyTime.dateTime(row.administration.occurred_at),
								name: row.administration.administered_by?.name ?? "",
							}) }</span>
							{ row.administration.prn_reason && <span>{ row.administration.prn_reason }</span> }
							{ row.administration.prn_follow_up_due_at && (
								<span>{ t("views.medications.oversight.follow_up_due", { time: agencyTime.dateTime(row.administration.prn_follow_up_due_at) }) }</span>
							) }
						</>
					) }
					actions={ (
						<Modal
							title={ t("views.medications.follow_up.title", { medication: row.medication_name ?? "" }) }
							trigger={ <Button size="xs">{ t("views.medications.follow_up.button") }</Button> }
						>
							<FollowUpForm administration={ row.administration } />
						</Modal>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}

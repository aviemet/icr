import { useTranslation } from "react-i18next"

import { Group, Link, Text } from "@/components"
import { CollectionPanel, RecordRow } from "@/features"
import { formatQuantity } from "@/features/Mar"
import { Routes } from "@/lib"

import { type LowSupplyQueueRow } from "./oversight"

interface LowSupplyQueueProps {
	rows: LowSupplyQueueRow[]
}

export function LowSupplyQueue({ rows }: LowSupplyQueueProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.medications.oversight.tabs.low_supply") }
			count={ rows.length }
			emptyLabel={ t("views.medications.oversight.empty.low_supply") }
		>
			{ rows.map(row => (
				<RecordRow
					key={ row.id }
					tone={ row.days_remaining < 2 ? "danger" : "warning" }
					title={ (
						<Group gap="xs">
							<Link href={ Routes.client(row.client.slug, { tab: "medical", section: "medications" }) }>{ row.client.name }</Link>
							<Text span>{ row.medication_name }</Text>
						</Group>
					) }
					meta={ (
						<>
							<span>{ t("views.medications.supply.on_hand", { count: formatQuantity(row.on_hand) }) }</span>
							<span>{ t("views.medications.supply.days_remaining", { count: row.days_remaining }) }</span>
						</>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}

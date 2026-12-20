import { Table } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { formatQuantity } from "@/features/Mar"
import { useAgencyTime } from "@/lib/hooks"

interface LedgerEntriesTableProps {
	entries: Schema.MarInventoryEntriesPersisted[]
}

export function LedgerEntriesTable({ entries }: LedgerEntriesTableProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()

	if(entries.length === 0) {
		return <Text size="sm" c="dimmed">{ t("views.medications.ledger.empty") }</Text>
	}

	return (
		<Table.ScrollContainer minWidth={ 640 }>
			<Table striped highlightOnHover verticalSpacing={ 4 } fz="xs">
				<Table.Thead>
					<Table.Tr>
						<Table.Th>{ t("views.medications.ledger.when") }</Table.Th>
						<Table.Th>{ t("views.medications.ledger.kind") }</Table.Th>
						<Table.Th ta="right">{ t("views.medications.ledger.quantity") }</Table.Th>
						<Table.Th ta="right">{ t("views.medications.ledger.balance") }</Table.Th>
						<Table.Th>{ t("views.medications.ledger.by") }</Table.Th>
						<Table.Th>{ t("views.medications.ledger.witness") }</Table.Th>
						<Table.Th>{ t("views.medications.ledger.note") }</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{ entries.map(entry => (
						<Table.Tr key={ entry.id }>
							<Table.Td>{ agencyTime.dateTime(entry.occurred_at) }</Table.Td>
							<Table.Td>{ t(`views.medications.ledger_kinds.${entry.kind}`) }</Table.Td>
							<Table.Td ta="right">{ formatQuantity(entry.quantity, true) }</Table.Td>
							<Table.Td ta="right">{ formatQuantity(entry.balance_after) }</Table.Td>
							<Table.Td>{ entry.performed_by?.name }</Table.Td>
							<Table.Td>{ entry.witness?.name ?? "-" }</Table.Td>
							<Table.Td>{ [entry.source, entry.reason].filter(Boolean).join(" - ") }</Table.Td>
						</Table.Tr>
					)) }
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	)
}

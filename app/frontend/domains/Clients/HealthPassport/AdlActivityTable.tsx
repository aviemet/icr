import { useTranslation } from "react-i18next"

import { Table, Text } from "@/components"
import { type HealthPassportActivity } from "@/types/HealthPassportActivity"

import { AssistanceLevelBadge } from "./AssistanceLevelBadge"
import { adlEntriesFor } from "./healthPassportDrafts"

interface AdlActivityTableProps {
	entries: Schema.ClientHealthPassportAdlsPersisted[] | undefined
	activities: readonly HealthPassportActivity[]
}

export function AdlActivityTable({ entries, activities }: AdlActivityTableProps) {
	const { t } = useTranslation()
	const rows = adlEntriesFor(entries, activities)

	if(rows.length === 0) {
		return <Text size="sm" c="dimmed">{ t("views.clients.show.health_passport.no_activities") }</Text>
	}

	return (
		<Table data={ rows }>
			<Table.Head>
				<Table.Row>
					<Table.HeadCell>{ t("views.clients.show.health_passport.columns.activity") }</Table.HeadCell>
					<Table.HeadCell>{ t("views.clients.show.health_passport.columns.assistance") }</Table.HeadCell>
					<Table.HeadCell>{ t("views.clients.show.health_passport.columns.equipment") }</Table.HeadCell>
					<Table.HeadCell>{ t("views.clients.show.health_passport.columns.notes") }</Table.HeadCell>
				</Table.Row>
			</Table.Head>
			<Table.Body>
				<Table.RowIterator>
					{ (row: Schema.ClientHealthPassportAdlsPersisted) => (
						<Table.Row key={ row.id }>
							<Table.Cell>{ t(`views.clients.show.health_passport.activities.${row.activity}`) }</Table.Cell>
							<Table.Cell><AssistanceLevelBadge level={ row.assistance_level } /></Table.Cell>
							<Table.Cell>{ row.equipment || "-" }</Table.Cell>
							<Table.Cell>{ row.notes || "-" }</Table.Cell>
						</Table.Row>
					) }
				</Table.RowIterator>
			</Table.Body>
		</Table>
	)
}

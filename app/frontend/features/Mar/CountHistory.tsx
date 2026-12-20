import { useTranslation } from "react-i18next"

import { Badge, Group, Stack, Text } from "@/components"
import { CollectionPanel } from "@/features/RecordShow/CollectionPanel"
import { RecordRow } from "@/features/RecordShow/RecordRow"
import { useAgencyTime } from "@/lib/hooks"

import { formatQuantity } from "./quantity"

interface CountHistoryProps {
	counts: Schema.MarCountsPersisted[]
	medicationNames: Map<string, string>
}

export function CountHistory({ counts, medicationNames }: CountHistoryProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()

	return (
		<CollectionPanel
			title={ t("views.medications.counts.history") }
			count={ counts.length }
			emptyLabel={ t("views.medications.counts.empty") }
		>
			{ counts.map(count => {
				const discrepancies = count.lines.filter(line => Number(line.discrepancy) !== 0)
				return (
					<RecordRow
						key={ count.id }
						tone={ discrepancies.some(line => !line.resolved_at) ? "danger" : "default" }
						title={ (
							<Group gap="xs">
								<span>{ agencyTime.dateTime(count.occurred_at) }</span>
								{ discrepancies.length > 0
									? <Badge size="sm" color="red" variant="light">{ t("views.medications.counts.discrepancies", { count: discrepancies.length }) }</Badge>
									: <Badge size="sm" color="green" variant="light">{ t("views.medications.counts.balanced") }</Badge> }
							</Group>
						) }
						meta={ (
							<Stack gap={ 2 }>
								<Text size="xs" c="dimmed">
									{ t("views.medications.counts.counted_by", { name: count.counted_by?.name, witness: count.witness?.name }) }
								</Text>
								{ count.lines.map(line => (
									<Text key={ line.id } size="xs" c={ Number(line.discrepancy) === 0 ? undefined : "red" }>
										{ t("views.medications.counts.line", {
											medication: medicationNames.get(line.prescription_id) ?? "",
											expected: formatQuantity(line.expected),
											counted: formatQuantity(line.counted),
										}) }
										{ line.explanation ? ` - ${line.explanation}` : "" }
										{ line.resolved_at ? ` (${t("views.medications.counts.resolved")})` : "" }
									</Text>
								)) }
							</Stack>
						) }
					/>
				)
			}) }
		</CollectionPanel>
	)
}

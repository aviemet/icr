import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Group, Link, SimpleGrid } from "@/components"
import { CollectionPanel, RecordRow } from "@/features"
import { AdministrationSummary, CountHistory } from "@/features/Mar"
import { Routes } from "@/lib"

export interface ShiftMedicationAdministration {
	id: string
	client_name: string
	client_slug: string
	medication_name: string | null
	prn: boolean
	administration: Schema.MarAdministrationsPersisted
}

export interface ShiftMedicationActivity {
	administrations: ShiftMedicationAdministration[]
	counts: Schema.MarCountsPersisted[]
	medication_names: Record<string, string | null>
}

interface ShiftMedicationPanelProps {
	activity: ShiftMedicationActivity
}

export function ShiftMedicationPanel({ activity }: ShiftMedicationPanelProps) {
	const { t } = useTranslation()
	const medicationNames = useMemo(
		() => new Map(Object.entries(activity.medication_names).map(([id, name]) => [id, name ?? ""])),
		[activity.medication_names],
	)

	return (
		<SimpleGrid cols={ { base: 1, md: 2 } } spacing="md">
			<CollectionPanel
				title={ t("views.shifts.show.medications_title") }
				count={ activity.administrations.length }
				emptyLabel={ t("views.shifts.show.medications_empty") }
			>
				{ activity.administrations.map(row => (
					<RecordRow
						key={ row.id }
						title={ (
							<Group gap="xs">
								<span>{ row.medication_name ?? "" }</span>
								{ row.prn && <Badge size="sm" variant="light">{ t("views.medications.prn") }</Badge> }
							</Group>
						) }
						meta={ (
							<>
								<Link href={ Routes.client(row.client_slug, { tab: "medical", section: "mar" }) } size="xs">
									{ row.client_name }
								</Link>
								<AdministrationSummary administration={ row.administration } />
							</>
						) }
					/>
				)) }
			</CollectionPanel>
			<CountHistory counts={ activity.counts } medicationNames={ medicationNames } />
		</SimpleGrid>
	)
}

import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Button, Group, Modal, Stack, Text } from "@/components"
import { DownloadIcon } from "@/components/Icons"
import { CollectionPanel } from "@/features"
import { formatQuantity, type StepUpState } from "@/features/Mar"
import { CountHistory } from "@/features/Mar"
import { Routes } from "@/lib"

import { LedgerEntriesTable } from "./LedgerEntriesTable"
import { type MedicationAccess } from "./medicationAccess"
import { SupplyEntryForm } from "./SupplyEntryForm"

export interface ControlledLedgerPrescription {
	id: string
	medication_name: string | null
	generic_name: string | null
	controlled: boolean
	controlled_schedule: Schema.Prescription["controlled_schedule"] | null
	active: boolean
	units_per_dose: number
	on_hand: number
	days_remaining: number | null
	open_discrepancies: number
	entries: Schema.MarInventoryEntriesPersisted[]
}

export interface ControlledLedgerPayload {
	prescriptions: ControlledLedgerPrescription[]
	counts: Schema.MarCountsPersisted[]
}

interface ControlledLedgerProps {
	clientSlug: string
	ledger: ControlledLedgerPayload | null | undefined
	access: MedicationAccess
	witnessOptions: Schema.EmployeesMember[]
	stepUp: StepUpState
}

export function ControlledLedger({ clientSlug, ledger, access, witnessOptions, stepUp }: ControlledLedgerProps) {
	const { t } = useTranslation()
	const medicationNames = useMemo(
		() => new Map((ledger?.prescriptions ?? []).map(prescription => [prescription.id, prescription.medication_name ?? ""])),
		[ledger],
	)

	if(!ledger) {
		return <Text size="sm" c="dimmed">{ t("views.medications.mar.unavailable") }</Text>
	}

	return (
		<Stack gap="lg">
			<Group justify="flex-end">
				<Button
					component="a"
					href={ Routes.controlledLedgerPdfClient(clientSlug) }
					target="_blank"
					variant="light"
					leftSection={ <DownloadIcon size={ 16 } /> }
				>
					{ t("views.medications.ledger.download_pdf") }
				</Button>
			</Group>
			{ ledger.prescriptions.length === 0 && (
				<Text size="sm" c="dimmed">{ t("views.medications.ledger.no_tracked") }</Text>
			) }
			{ ledger.prescriptions.map(prescription => (
				<CollectionPanel
					key={ prescription.id }
					title={ prescription.medication_name ?? "" }
					accent={ prescription.open_discrepancies > 0 ? "red" : undefined }
					actions={ access.receive_supply && prescription.active && (
						<Modal
							size="lg"
							title={ `${t("views.medications.orders.record_supply")}: ${prescription.medication_name ?? ""}` }
							trigger={ <Button size="xs" variant="light">{ t("views.medications.orders.record_supply") }</Button> }
						>
							<SupplyEntryForm
								clientSlug={ clientSlug }
								prescription={ { id: prescription.id, controlled: prescription.controlled, on_hand: prescription.on_hand } }
								canAdjust={ access.adjust_supply }
								witnessOptions={ witnessOptions }
								stepUp={ stepUp }
							/>
						</Modal>
					) }
				>
					<Stack gap="xs" p="xs">
						<Group gap="xs">
							{ prescription.controlled_schedule && (
								<Badge size="sm" color="red" variant="light">
									{ t(`views.medications.controlled_schedules.${prescription.controlled_schedule}`) }
								</Badge>
							) }
							<Badge size="sm" variant="light">
								{ t("views.medications.supply.on_hand", { count: formatQuantity(prescription.on_hand) }) }
							</Badge>
							{ prescription.days_remaining !== null && (
								<Badge size="sm" variant="light" color={ prescription.days_remaining < 7 ? "orange" : "gray" }>
									{ t("views.medications.supply.days_remaining", { count: prescription.days_remaining }) }
								</Badge>
							) }
							{ prescription.open_discrepancies > 0 && (
								<Badge size="sm" color="red" variant="filled">
									{ t("views.medications.counts.discrepancies", { count: prescription.open_discrepancies }) }
								</Badge>
							) }
						</Group>
						<LedgerEntriesTable entries={ prescription.entries } />
					</Stack>
				</CollectionPanel>
			)) }
			<CountHistory counts={ ledger.counts } medicationNames={ medicationNames } />
		</Stack>
	)
}

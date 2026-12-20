import { Modal as MantineModal } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Group, Menu } from "@/components"
import { DeleteButton } from "@/components/Button"
import { DotsIcon } from "@/components/Icons"
import { type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"

import { ChangeOrderForm } from "./ChangeOrderForm"
import { DiscontinueForm } from "./DiscontinueForm"
import { type MedicationAccess } from "./medicationAccess"
import { ScheduleForm } from "./ScheduleForm"
import { SupplyEntryForm } from "./SupplyEntryForm"


type PrescriptionAction = "schedule" | "supply" | "change_order" | "discontinue"

interface PrescriptionActionsProps {
	clientSlug: string
	prescription: Schema.PrescriptionsPersisted
	access: MedicationAccess
	pharmacyOptions: Schema.PharmaciesOptions[]
	witnessOptions: Schema.EmployeesMember[]
	stepUp: StepUpState
}

export function PrescriptionActions({
	clientSlug,
	prescription,
	access,
	pharmacyOptions,
	witnessOptions,
	stepUp,
}: PrescriptionActionsProps) {
	const { t } = useTranslation()
	const [action, setAction] = useState<PrescriptionAction | null>(null)
	const close = () => setAction(null)
	const current = prescription.active && !prescription.discontinued_at
	const name = prescription.medication?.name ?? ""

	const items: { key: PrescriptionAction, label: string, visible: boolean }[] = [
		{ key: "schedule", label: t("views.medications.orders.edit_times"), visible: current && access.manage_orders && !prescription.prn },
		{ key: "supply", label: t("views.medications.orders.record_supply"), visible: prescription.track_inventory && access.receive_supply },
		{ key: "change_order", label: t("views.medications.orders.change_order"), visible: current && access.manage_orders },
		{ key: "discontinue", label: t("views.medications.orders.discontinue"), visible: current && access.manage_orders },
	]
	const visibleItems = items.filter(item => item.visible)

	return (
		<Group gap="xs" wrap="nowrap">
			{ visibleItems.length > 0 && (
				<Menu position="bottom-end" withinPortal>
					<Menu.Target>
						<ActionIcon variant="subtle" aria-label={ t("views.medications.orders.actions_for", { name }) }>
							<DotsIcon size={ 18 } />
						</ActionIcon>
					</Menu.Target>
					<Menu.Dropdown>
						{ visibleItems.map(item => (
							<Menu.Item key={ item.key } onClick={ () => setAction(item.key) }>{ item.label }</Menu.Item>
						)) }
					</Menu.Dropdown>
				</Menu>
			) }
			{ access.manage_orders && (
				<DeleteButton
					href={ Routes.clientPrescription(clientSlug, prescription.id) }
					label={ name }
					confirmMessage={ t("views.medications.orders.delete_confirm", { name }) }
				/>
			) }
			<MantineModal
				opened={ action !== null }
				onClose={ close }
				size={ action === "change_order" ? "xl" : "lg" }
				title={ action ? `${items.find(item => item.key === action)?.label ?? ""}: ${name}` : "" }
			>
				{ action === "schedule" && <ScheduleForm clientSlug={ clientSlug } prescription={ prescription } onSuccess={ close } /> }
				{ action === "discontinue" && <DiscontinueForm clientSlug={ clientSlug } prescription={ prescription } onSuccess={ close } /> }
				{ action === "change_order" && (
					<ChangeOrderForm
						clientSlug={ clientSlug }
						prescription={ prescription }
						pharmacyOptions={ pharmacyOptions }
						onSuccess={ close }
					/>
				) }
				{ action === "supply" && (
					<SupplyEntryForm
						clientSlug={ clientSlug }
						prescription={ { ...prescription, pharmacy_name: prescription.pharmacy?.name } }
						canAdjust={ access.adjust_supply }
						witnessOptions={ witnessOptions }
						stepUp={ stepUp }
						onSuccess={ close }
					/>
				) }
			</MantineModal>
		</Group>
	)
}

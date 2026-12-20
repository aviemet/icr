import { useTranslation } from "react-i18next"

import { Button, Group, Modal } from "@/components"
import { DeleteButton } from "@/components/Button"
import { CollectionAddModal, CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"

import { PharmacyForm } from "./PharmacyForm"

interface PharmaciesPanelProps {
	pharmacies: Schema.PharmaciesPersisted[]
}

export function PharmaciesPanel({ pharmacies }: PharmaciesPanelProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.medications.pharmacies.title") }
			count={ pharmacies.length }
			emptyLabel={ t("views.medications.pharmacies.empty") }
			actions={ (
				<CollectionAddModal canUpdate label={ t("views.medications.pharmacies.add") }>
					<PharmacyForm />
				</CollectionAddModal>
			) }
		>
			{ pharmacies.map(pharmacy => (
				<RecordRow
					key={ pharmacy.id }
					title={ pharmacy.name }
					meta={ (
						<>
							{ pharmacy.phone && <span>{ pharmacy.phone }</span> }
							{ pharmacy.address && <span>{ pharmacy.address }</span> }
						</>
					) }
					actions={ (
						<Group gap="xs">
							<Modal
								title={ pharmacy.name }
								trigger={ <Button size="xs" variant="subtle">{ t("views.medications.pharmacies.edit") }</Button> }
							>
								<PharmacyForm pharmacy={ pharmacy } />
							</Modal>
							<DeleteButton href={ Routes.settingsPharmacy(pharmacy.id) } label={ pharmacy.name } />
						</Group>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}

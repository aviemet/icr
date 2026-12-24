import { useTranslation } from "react-i18next"

import { Group, Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { MedPassClientButton } from "@/domains/Mar/MedPassClientButton"
import {
	CollectionAddModal,
	CollectionPanel,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useFeatures, useRecordCanUpdate } from "@/lib/hooks"

import { AddPrescriptionForm } from "./AddPrescriptionForm"
import { MarSetupBanner } from "./MarSetupBanner"
import {
	NO_MEDICATION_ACCESS,
	UNVERIFIED_STEP_UP,
	type MedicationProps,
} from "./medicationAccess"
import { PrescriptionActions } from "./PrescriptionActions"
import { PrescriptionMeta } from "./PrescriptionMeta"

interface MedicalMedicationsProps extends MedicationProps {
	client: Schema.ClientsShow
}

export function MedicalMedications({
	client,
	medication_access,
	pharmacy_options = [],
	witness_options = [],
	step_up = UNVERIFIED_STEP_UP,
}: MedicalMedicationsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const { enabled } = useFeatures()
	const marEnabled = enabled("medication_administration") && medication_access !== undefined
	const access = medication_access ?? NO_MEDICATION_ACCESS
	const canAdd = marEnabled ? access.manage_orders : canUpdate
	const active = client.prescriptions.filter(prescription => prescription.active && !prescription.discontinued_at)
	const historical = client.prescriptions.filter(prescription => !prescription.active || Boolean(prescription.discontinued_at))
	const defaultDoctorId = client.doctors[0]?.id ?? ""

	const rowActions = (prescription: Schema.PrescriptionsPersisted) => {
		if(marEnabled) {
			return (
				<PrescriptionActions
					clientSlug={ client.slug }
					prescription={ prescription }
					access={ access }
					pharmacyOptions={ pharmacy_options }
					witnessOptions={ witness_options }
					stepUp={ step_up }
				/>
			)
		}
		if(!canUpdate) return undefined

		return (
			<DeleteButton
				href={ Routes.clientPrescription(client.slug, prescription.id) }
				label={ prescription.medication?.name }
			/>
		)
	}

	return (
		<Stack gap="lg">
			{ marEnabled && <MarSetupBanner prescriptions={ active } /> }
			<CollectionPanel
				title={ t("views.clients.show.medical.active_prescriptions") }
				emptyLabel={ t("views.clients.show.medical.empty_active_prescriptions") }
				actions={ (
					<Group gap="xs" wrap="nowrap">
						{ marEnabled && access.med_pass && active.length > 0 && (
							<MedPassClientButton clientSlug={ client.slug } size="xs" />
						) }
						<CollectionAddModal
							canUpdate={ canAdd }
							label={ t("views.clients.show.medical.add_prescription") }
						>
							<AddPrescriptionForm
								clientSlug={ client.slug }
								defaultDoctorId={ defaultDoctorId }
								marEnabled={ marEnabled }
								pharmacyOptions={ pharmacy_options }
							/>
						</CollectionAddModal>
					</Group>
				) }
			>
				{ active.map(prescription => (
					<RecordRow
						key={ prescription.id }
						title={ prescription.medication?.name }
						meta={ <PrescriptionMeta prescription={ prescription } marEnabled={ marEnabled } /> }
						actions={ rowActions(prescription) }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.clients.show.medical.historical_prescriptions") }
				emptyLabel={ t("views.clients.show.medical.empty_historical_prescriptions") }
			>
				{ historical.map(prescription => (
					<RecordRow
						key={ prescription.id }
						title={ prescription.medication?.name }
						meta={ <PrescriptionMeta prescription={ prescription } marEnabled={ marEnabled } /> }
						actions={ rowActions(prescription) }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}

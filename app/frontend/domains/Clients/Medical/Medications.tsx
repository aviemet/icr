import { useTranslation } from "react-i18next"

import { Group, Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import {
	DateInput,
	NumberInput,
	Select,
	TextInput,
	Textarea,
} from "@/components/Inputs"
import { DoctorsDropdown } from "@/components/Inputs/Dropdowns"
import {
	CollectionAddModal,
	CollectionPanel,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import {
	ADMIN_METHOD_OPTIONS,
	AMOUNT_UNIT_OPTIONS,
	FREQ_PERIOD_OPTIONS,
	isActivePrescription,
} from "./prescriptionHelpers"
import { PrescriptionMeta } from "./PrescriptionMeta"

interface MedicalMedicationsProps {
	client: Schema.ClientsShow
}

export function MedicalMedications({ client }: MedicalMedicationsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const active = client.prescriptions.filter(isActivePrescription)
	const historical = client.prescriptions.filter(prescription => !isActivePrescription(prescription))
	const defaultDoctorId = client.doctors[0]?.id ?? ""

	const amountUnitOptions = AMOUNT_UNIT_OPTIONS.map(option => ({
		value: option.value,
		label: t(`views.clients.show.medical.amount_units.${option.value}`),
	}))
	const freqPeriodOptions = FREQ_PERIOD_OPTIONS.map(option => ({
		value: option.value,
		label: t(`views.clients.show.medical.freq_periods.${option.value}`),
	}))
	const adminMethodOptions = ADMIN_METHOD_OPTIONS.map(option => ({
		value: option.value,
		label: t(`views.clients.show.medical.admin_methods.${option.value}`),
	}))

	return (
		<Stack gap="lg">
			<CollectionPanel
				title={ t("views.clients.show.medical.active_prescriptions") }
				count={ active.length }
				emptyLabel={ t("views.clients.show.medical.empty_active_prescriptions") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.medical.add_prescription") }
					>
						<Form
							action={ Routes.clientPrescriptions(client.slug) }
							method="post"
							initialData={ {
								prescription: {
									doctor_id: defaultDoctorId,
									starts_at: "",
									ends_at: "",
									medication: {
										name: "",
										generic_name: "",
										notes: "",
									},
									dosage: {
										amount: "",
										amount_unit: "mg",
										freq_amount: 1,
										freq_period: "day",
										administration_method: "oral",
										notes: "",
									},
								},
							} }
						>
							<Stack gap="sm">
								<TextInput
									name="prescription.medication.name"
									label={ t("views.clients.show.medical.medication") }
									required
								/>
								<TextInput
									name="prescription.medication.generic_name"
									label={ t("views.clients.show.medical.generic_name") }
								/>
								<Group grow>
									<NumberInput
										name="prescription.dosage.amount"
										label={ t("views.clients.show.medical.amount") }
										required
									/>
									<Select
										name="prescription.dosage.amount_unit"
										label={ t("views.clients.show.medical.unit") }
										options={ amountUnitOptions }
									/>
								</Group>
								<Group grow>
									<NumberInput
										name="prescription.dosage.freq_amount"
										label={ t("views.clients.show.medical.frequency_amount") }
									/>
									<Select
										name="prescription.dosage.freq_period"
										label={ t("views.clients.show.medical.frequency_period") }
										options={ freqPeriodOptions }
									/>
								</Group>
								<Select
									name="prescription.dosage.administration_method"
									label={ t("views.clients.show.medical.administration_method") }
									options={ adminMethodOptions }
								/>
								<DoctorsDropdown name="prescription.doctor_id" required />
								<Group grow>
									<DateInput
										name="prescription.starts_at"
										label={ t("views.common.dates.starts") }
									/>
									<DateInput
										name="prescription.ends_at"
										label={ t("views.common.dates.ends") }
									/>
								</Group>
								<Textarea
									name="prescription.dosage.notes"
									label={ t("views.clients.show.medical.notes") }
									minRows={ 2 }
								/>
								<Submit>{ t("views.clients.show.medical.add_prescription") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ active.map(prescription => (
					<RecordRow
						key={ prescription.id }
						title={ prescription.medication?.name }
						meta={ <PrescriptionMeta prescription={ prescription } /> }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientPrescription(client.slug, prescription.id) }
									label={ prescription.medication?.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.clients.show.medical.historical_prescriptions") }
				count={ historical.length }
				emptyLabel={ t("views.clients.show.medical.empty_historical_prescriptions") }
			>
				{ historical.map(prescription => (
					<RecordRow
						key={ prescription.id }
						title={ prescription.medication?.name }
						meta={ <PrescriptionMeta prescription={ prescription } /> }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientPrescription(client.slug, prescription.id) }
									label={ prescription.medication?.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}

import { useTranslation } from "react-i18next"

import { Link, Presence, Stack, Text } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import {
	Checkbox,
	DateInput,
	Select,
	TextInput,
	Textarea,
} from "@/components/Inputs"
import { DoctorsDropdown } from "@/components/Inputs/Dropdowns"
import {
	CollectionAddModal,
	CollectionPanel,
	MetricTile,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

interface MedicalOverviewProps {
	client: Schema.ClientsShow
}

function allergyTone(severity: string) {
	if(severity === "life_threatening" || severity === "severe") return "danger"
	if(severity === "moderate") return "warning"
	return "default"
}

export function MedicalOverview({ client }: MedicalOverviewProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const defaultDoctorId = client.doctors[0]?.id ?? ""

	const severityOptions = [
		{ value: "mild", label: t("views.clients.show.medical.severities.mild") },
		{ value: "moderate", label: t("views.clients.show.medical.severities.moderate") },
		{ value: "severe", label: t("views.clients.show.medical.severities.severe") },
		{ value: "life_threatening", label: t("views.clients.show.medical.severities.life_threatening") },
	]

	return (
		<Stack gap="lg">
			<MetricTile title={ t("views.clients.show.medical.preferred_hospital") }>
				<Text size="sm"><Presence>{ client.preferred_hospital }</Presence></Text>
			</MetricTile>

			<CollectionPanel
				title={ t("views.clients.show.medical.doctors") }
				count={ client.doctors_clients.length }
				emptyLabel={ t("views.clients.show.medical.empty_doctors") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.medical.link_doctor") }
					>
						<Form
							action={ Routes.clientDoctors(client.slug) }
							method="post"
							initialData={ { doctor_id: "", notes: "" } }
						>
							<Stack gap="sm">
								<DoctorsDropdown name="doctor_id" required />
								<Textarea
									name="notes"
									label={ t("views.clients.show.medical.notes") }
									minRows={ 2 }
								/>
								<Submit>{ t("views.clients.show.medical.link_doctor") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ client.doctors_clients.map(doctorsClient => (
					<RecordRow
						key={ doctorsClient.id }
						title={ (
							<Link href={ Routes.doctor(doctorsClient.doctor.slug) }>
								{ doctorsClient.doctor.person?.name || doctorsClient.doctor.name }
							</Link>
						) }
						meta={ (
							<>
								{ doctorsClient.doctor.specialty && <span>{ doctorsClient.doctor.specialty }</span> }
								{ doctorsClient.notes && <span>{ doctorsClient.notes }</span> }
							</>
						) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientDoctor(client.slug, doctorsClient.doctor_id) }
									label={ doctorsClient.doctor.person?.name || doctorsClient.doctor.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.clients.show.medical.allergies") }
				count={ client.allergies.length }
				emptyLabel={ t("views.clients.show.medical.empty_allergies") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.medical.add_allergy") }
					>
						<Form
							action={ Routes.clientAllergies(client.slug) }
							method="post"
							initialData={ {
								allergy: {
									name: "",
									severity: "mild",
									reaction: "",
									notes: "",
									active: true,
								},
							} }
						>
							<Stack gap="sm">
								<TextInput
									name="allergy.name"
									label={ t("views.clients.show.medical.name") }
									required
								/>
								<Select
									name="allergy.severity"
									label={ t("views.clients.show.medical.severity") }
									options={ severityOptions }
								/>
								<TextInput
									name="allergy.reaction"
									label={ t("views.clients.show.medical.reaction") }
								/>
								<Textarea
									name="allergy.notes"
									label={ t("views.clients.show.medical.notes") }
									minRows={ 2 }
								/>
								<Checkbox
									name="allergy.active"
									label={ t("views.common.status.active") }
								/>
								<Submit>{ t("views.clients.show.medical.add_allergy") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ client.allergies.map(allergy => (
					<RecordRow
						key={ allergy.id }
						tone={ allergyTone(allergy.severity) }
						title={ `${allergy.name} (${allergy.severity})` }
						meta={ (
							<>
								{ allergy.reaction && <span>{ allergy.reaction }</span> }
								{ !allergy.active && <span>{ t("views.common.status.inactive") }</span> }
							</>
						) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientAllergy(client.slug, allergy.id) }
									label={ allergy.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.clients.show.medical.diagnoses") }
				count={ client.diagnoses.length }
				emptyLabel={ t("views.clients.show.medical.empty_diagnoses") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.medical.add_diagnosis") }
					>
						<Form
							action={ Routes.clientDiagnoses(client.slug) }
							method="post"
							initialData={ {
								diagnosis: {
									name: "",
									code: "",
									diagnosed_on: "",
									notes: "",
									active: true,
									doctor_id: defaultDoctorId,
								},
							} }
						>
							<Stack gap="sm">
								<TextInput
									name="diagnosis.name"
									label={ t("views.clients.show.medical.name") }
									required
								/>
								<TextInput
									name="diagnosis.code"
									label={ t("views.clients.show.medical.code") }
								/>
								<DateInput
									name="diagnosis.diagnosed_on"
									label={ t("views.clients.show.medical.diagnosed_on") }
								/>
								<DoctorsDropdown name="diagnosis.doctor_id" />
								<Textarea
									name="diagnosis.notes"
									label={ t("views.clients.show.medical.notes") }
									minRows={ 2 }
								/>
								<Checkbox
									name="diagnosis.active"
									label={ t("views.common.status.active") }
								/>
								<Submit>{ t("views.clients.show.medical.add_diagnosis") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ client.diagnoses.map(diagnosis => (
					<RecordRow
						key={ diagnosis.id }
						title={ diagnosis.code ? `${diagnosis.name} (${diagnosis.code})` : diagnosis.name }
						meta={ (
							<>
								{ diagnosis.doctor && (
									<span>
										{ t("views.clients.show.medical.doctor") }:{ " " }
										<Link href={ Routes.doctor(diagnosis.doctor.slug) }>
											{ diagnosis.doctor.person?.name || diagnosis.doctor.name }
										</Link>
									</span>
								) }
								{ !diagnosis.active && <span>{ t("views.common.status.inactive") }</span> }
							</>
						) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientDiagnosis(client.slug, diagnosis.id) }
									label={ diagnosis.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}

import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput, Select, TextInput, Textarea } from "@/components/Inputs"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import { CollectionAddModal, CollectionPanel, DocumentLibrary, RecordRow } from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

interface EmployeeCredentialsProps {
	employee: EmployeeShowRecord
}

const CREDENTIAL_TYPE_VALUES = ["cpr", "first_aid", "drivers_license", "professional_license", "other"] as const
const CLEARANCE_TYPE_VALUES = ["tb", "physical", "other"] as const
const CLEARANCE_STATUS_VALUES = ["pending", "cleared", "expired"] as const
const ID_TYPE_VALUES = ["drivers_license", "passport", "state_id", "military_id", "employee_id", "other"] as const

function expiryTone(expiresOn: string | Date | null | undefined) {
	if(!expiresOn) return "default"
	const expires = new Date(expiresOn)
	const soon = new Date()
	soon.setDate(soon.getDate() + 60)
	if(expires < new Date()) return "danger"
	if(expires <= soon) return "warning"
	return "default"
}

export function EmployeeCredentials({ employee }: EmployeeCredentialsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()

	const credentialTypeOptions = CREDENTIAL_TYPE_VALUES.map(value => ({
		value,
		label: t(`views.employees.show.credentials.credential_types.${value}`),
	}))

	const clearanceTypeOptions = CLEARANCE_TYPE_VALUES.map(value => ({
		value,
		label: t(`views.employees.show.credentials.clearance_types.${value}`),
	}))

	const clearanceStatusOptions = CLEARANCE_STATUS_VALUES.map(value => ({
		value,
		label: t(`views.employees.show.credentials.clearance_statuses.${value}`),
	}))

	const idTypeOptions = ID_TYPE_VALUES.map(value => ({
		value,
		label: t(`views.employees.show.credentials.id_types.${value}`),
	}))

	return (
		<Stack gap="lg">
			<CollectionPanel
				title={ t("views.employees.show.credentials.identifications") }
				count={ employee.identifications.length }
				emptyLabel={ t("views.employees.show.credentials.empty_identifications") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.credentials.add_identification") }
					>
						<Form
							action={ Routes.employeeIdentifications(employee.slug) }
							method="post"
							initialData={ {
								identification: {
									id_type: "drivers_license",
									number: "",
									issued_at: "",
									expires_at: "",
									notes: "",
								},
							} }
						>
							<Stack gap="sm">
								<Select name="identification.id_type" label={ t("views.employees.show.credentials.fields.type") } options={ idTypeOptions } />
								<TextInput name="identification.number" label={ t("views.employees.show.credentials.fields.number") } required />
								<DateInput name="identification.issued_at" label={ t("views.employees.show.credentials.fields.issued") } />
								<DateInput name="identification.expires_at" label={ t("views.employees.show.credentials.fields.expires") } />
								<Textarea name="identification.notes" label={ t("views.common.status.notes") } minRows={ 2 } />
								<Submit>{ t("views.employees.show.credentials.add_identification") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ employee.identifications.map(identification => (
					<Stack key={ identification.id } gap="xs">
						<RecordRow
							tone={ expiryTone(identification.expires_at) }
							title={ `${identification.id_type} - ${identification.number}` }
							meta={ identification.expires_at
								? <DateTimeFormatter>{ identification.expires_at }</DateTimeFormatter>
								: "-" }
							actions={ canUpdate
								? (
									<DeleteButton
										href={ Routes.employeeIdentification(employee.slug, identification.id) }
										label={ identification.number }
									/>
								)
								: undefined }
						/>
						<DocumentLibrary
							title={ identification.number }
							documents={ identification.documents ?? [] }
							canUpdate={ canUpdate }
							createUrl={ Routes.employeeIdentificationDocuments(employee.slug, identification.id) }
							destroyUrl={ id => Routes.employeeIdentificationDocument(employee.slug, identification.id, id) }
							versionUrl={ id => Routes.versionsEmployeeIdentificationDocument(employee.slug, identification.id, id) }
						/>
					</Stack>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.employees.show.credentials.credentials") }
				count={ employee.credentials.length }
				emptyLabel={ t("views.employees.show.credentials.empty_credentials") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.credentials.add_credential") }
					>
						<Form
							action={ Routes.employeeCredentials(employee.slug) }
							method="post"
							initialData={ {
								credential: {
									name: "",
									credential_type: "cpr",
									number: "",
									issued_on: "",
									expires_on: "",
									notes: "",
								},
							} }
						>
							<Stack gap="sm">
								<TextInput name="credential.name" label={ t("views.employees.show.credentials.fields.name") } required />
								<Select name="credential.credential_type" label={ t("views.employees.show.credentials.fields.type") } options={ credentialTypeOptions } />
								<TextInput name="credential.number" label={ t("views.employees.show.credentials.fields.number") } />
								<DateInput name="credential.issued_on" label={ t("views.employees.show.credentials.fields.issued") } />
								<DateInput name="credential.expires_on" label={ t("views.employees.show.credentials.fields.expires") } />
								<Textarea name="credential.notes" label={ t("views.common.status.notes") } minRows={ 2 } />
								<Submit>{ t("views.employees.show.credentials.add_credential") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ employee.credentials.map(credential => (
					<RecordRow
						key={ credential.id }
						tone={ expiryTone(credential.expires_on) }
						title={ credential.name }
						meta={ (
							<>
								<span>{ credential.credential_type }</span>
								{ credential.expires_on && (
									<span><DateTimeFormatter>{ credential.expires_on }</DateTimeFormatter></span>
								) }
							</>
						) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.employeeCredential(employee.slug, credential.id) }
									label={ credential.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.employees.show.credentials.clearances") }
				count={ employee.clearances.length }
				emptyLabel={ t("views.employees.show.credentials.empty_clearances") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.credentials.add_clearance") }
					>
						<Form
							action={ Routes.employeeClearances(employee.slug) }
							method="post"
							initialData={ {
								clearance: {
									clearance_type: "tb",
									status: "pending",
									cleared_on: "",
									expires_on: "",
									notes: "",
								},
							} }
						>
							<Stack gap="sm">
								<Select name="clearance.clearance_type" label={ t("views.employees.show.credentials.fields.type") } options={ clearanceTypeOptions } />
								<Select name="clearance.status" label={ t("views.employees.show.credentials.fields.status") } options={ clearanceStatusOptions } />
								<DateInput name="clearance.cleared_on" label={ t("views.employees.show.credentials.fields.cleared_on") } />
								<DateInput name="clearance.expires_on" label={ t("views.employees.show.credentials.fields.expires") } />
								<Textarea name="clearance.notes" label={ t("views.common.status.notes") } minRows={ 2 } />
								<Submit>{ t("views.employees.show.credentials.add_clearance") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ employee.clearances.map(clearance => (
					<RecordRow
						key={ clearance.id }
						tone={ clearance.status === "expired" ? "danger" : expiryTone(clearance.expires_on) }
						title={ `${clearance.clearance_type} (${clearance.status})` }
						meta={ clearance.expires_on
							? <DateTimeFormatter>{ clearance.expires_on }</DateTimeFormatter>
							: "-" }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.employeeClearance(employee.slug, clearance.id) }
									label={ clearance.clearance_type }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}

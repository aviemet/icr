import { isEmpty } from "es-toolkit/compat"
import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit, useFormField } from "@/components/Form"
import { Select, TextInput, Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"
import { useGetDoctorsAsOptions } from "@/queries"

const NEW_DOCTOR = "new"
const DOCTOR_SEPARATOR = "__separator__"

interface LinkDoctorFormProps {
	clientSlug: string
}

function LinkDoctorFields() {
	const { t } = useTranslation()
	const [doctorId] = useFormField("doctors_client.doctor_id")
	const { data, isStale, refetch } = useGetDoctorsAsOptions()
	const creatingDoctor = doctorId === NEW_DOCTOR

	const options = [
		{ value: NEW_DOCTOR, label: t("views.clients.show.medical.new_doctor") },
		{ value: DOCTOR_SEPARATOR, label: "────────", disabled: true },
		...(data ?? []).map(doctor => ({
			value: doctor.id,
			label: doctor.name,
		})),
	]

	return (
		<Stack gap="sm">
			<Select
				name="doctors_client.doctor_id"
				label={ t("views.clients.show.medical.doctor") }
				options={ options }
				required
				searchable
				clearable
				onDropdownOpen={ () => {
					if(isEmpty(data) || isStale) refetch()
				} }
			/>
			{ creatingDoctor && (
				<>
					<TextInput
						name="doctor.person.first_name"
						label={ t("views.common.person.first_name") }
						required
					/>
					<TextInput
						name="doctor.person.last_name"
						label={ t("views.common.person.last_name") }
						required
					/>
					<TextInput
						name="doctor.person.middle_name"
						label={ t("views.common.person.middle_name") }
					/>
					<TextInput
						name="doctor.specialty"
						label={ t("views.doctors.form.specialty") }
					/>
					<TextInput
						name="doctor.npi"
						label={ t("views.doctors.form.npi") }
					/>
					<TextInput
						name="doctor.practice_name"
						label={ t("views.doctors.form.practice") }
					/>
					<TextInput
						name="doctor.person.contact.phones[0].number"
						label={ t("views.common.contact.phone") }
					/>
				</>
			) }
			<Textarea
				name="doctors_client.notes"
				label={ t("views.clients.show.medical.notes") }
				minRows={ 2 }
			/>
			<Submit>
				{ creatingDoctor
					? t("views.clients.show.medical.create_and_link_doctor")
					: t("views.clients.show.medical.link_doctor") }
			</Submit>
		</Stack>
	)
}

export function LinkDoctorForm({ clientSlug }: LinkDoctorFormProps) {
	return (
		<Form
			action={ Routes.clientDoctors(clientSlug) }
			method="post"
			initialData={ {
				doctors_client: {
					doctor_id: "",
					notes: "",
				},
				doctor: {
					specialty: "",
					npi: "",
					practice_name: "",
					person: {
						first_name: "",
						last_name: "",
						middle_name: "",
						contact: {
							phones: [{ number: "" }],
						},
					},
				},
			} }
		>
			<LinkDoctorFields />
		</Form>
	)
}

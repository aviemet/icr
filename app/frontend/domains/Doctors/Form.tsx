import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput, Textarea } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib"

type DoctorFormRecord = Schema.DoctorsFormData | Schema.DoctorsEdit

type TDoctorFormData = {
	doctor: DoctorFormRecord
}

export interface DoctorFormProps {
	to: string
	method?: HTTPVerb
	doctor: DoctorFormRecord
}

export function DoctorForm({ method = "post", to, doctor, ...props }: DoctorFormProps) {
	const { t } = useTranslation()

	return (
		<Form<TDoctorFormData>
			action={ to }
			initialData={ { doctor } }
			method={ method }
			{ ...props }
		>
			<Grid>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.person.first_name" label={ t("views.common.person.first_name") } required />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.person.last_name" label={ t("views.common.person.last_name") } required />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.person.middle_name" label={ t("views.common.person.middle_name") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.specialty" label={ t("views.doctors.form.specialty") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.npi" label={ t("views.doctors.form.npi") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.practice_name" label={ t("views.doctors.form.practice") } />
				</Grid.Col>
				<Grid.Col span={ { base: 12, sm: 6 } }>
					<TextInput name="doctor.person.contact.phones[0].number" label={ t("views.common.contact.phone") } />
				</Grid.Col>
				<Grid.Col>
					<Textarea name="doctor.notes" label={ t("views.common.status.notes") } minRows={ 3 } />
				</Grid.Col>
				<Grid.Col>
					<Submit>
						{ doctor.id
							? t("views.doctors.form.update")
							: t("views.doctors.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}

import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { DoctorForm } from "@/domains/Doctors/Form"
import { Routes } from "@/lib"

interface INewDoctorProps {
	doctor: Schema.DoctorsFormData
}

const NewDoctor = ({ ...data }: INewDoctorProps) => {
	const { t } = useTranslation()
	const title = t("views.doctors.new.title")

	return (
		<Page title={ title }>

			<Section>
				<Title>{ title }</Title>

				<DoctorForm
					to={ Routes.doctors() }
					{ ...data }
				/>
			</Section>

		</Page>
	)
}

export default NewDoctor

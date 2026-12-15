import { useTranslation } from "react-i18next"

import { DoctorForm } from "@/domains/Doctors/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface INewDoctorProps {
	doctor: Schema.DoctorsFormData
}

const NewDoctor = ({ ...data }: INewDoctorProps) => {
	const { t } = useTranslation()
	const title = t("views.doctors.new.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.doctors.index.title"), href: Routes.doctors() },
				{ title },
			] }
		>
			<DoctorForm
				to={ Routes.doctors() }
				{ ...data }
			/>
		</RecordFormPage>
	)
}

export default NewDoctor

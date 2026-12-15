import { useTranslation } from "react-i18next"

import { DoctorForm } from "@/domains/Doctors/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface EditDoctorProps {
	doctor: Schema.DoctorsEdit
}

const EditDoctor = ({ doctor }: EditDoctorProps) => {
	const { t } = useTranslation()
	const title = t("views.doctors.edit.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.doctors.index.title"), href: Routes.doctors() },
				{ title: doctor.person?.name || doctor.name, href: Routes.doctor(doctor.slug) },
				{ title },
			] }
		>
			<DoctorForm
				method="put"
				to={ Routes.doctor(doctor.slug) }
				doctor={ doctor }
			/>
		</RecordFormPage>
	)
}

export default EditDoctor

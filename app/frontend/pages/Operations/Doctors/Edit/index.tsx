import { useTranslation } from "react-i18next"

import { DoctorForm } from "@/domains/Doctors/Form"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface EditDoctorProps {
	doctor: Schema.DoctorsEdit
}

const EditDoctor = ({ doctor }: EditDoctorProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.doctors.edit.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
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

export default withLayout(EditDoctor, "operations")

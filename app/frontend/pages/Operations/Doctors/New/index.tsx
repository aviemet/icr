import { useTranslation } from "react-i18next"

import { DoctorForm } from "@/domains/Doctors/Form"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface INewDoctorProps {
	doctor: Schema.DoctorsFormData
}

const NewDoctor = ({ ...data }: INewDoctorProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.doctors.new.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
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

export default withLayout(NewDoctor, "operations")

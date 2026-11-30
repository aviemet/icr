import { useTranslation } from "react-i18next"

import { TrainingAvailabilityButton } from "@/domains/Trainings/AvailabilityButton"
import { TrainingForm } from "@/domains/Trainings/Form"
import { type TrainingClientOption } from "@/domains/Trainings/Index/ClientFilter"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface EditTrainingProps {
	training: Schema.EmployeeTrainingsEdit
	client_options?: TrainingClientOption[]
}

const EditTraining = ({ training, client_options = [] }: EditTrainingProps) => {
	const { t } = useTranslation()
	const title = t("views.trainings.edit.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.trainings.edit.description") }
			breadcrumbs={ [
				{ title: t("views.trainings.index.title"), href: Routes.trainings() },
				{ title: training.name || t("views.trainings.show.title"), href: Routes.training(training.id) },
				{ title: t("views.trainings.edit.breadcrumb") },
			] }
			actions={ <TrainingAvailabilityButton training={ training } /> }
		>
			<TrainingForm
				method="put"
				to={ Routes.training(training.id) }
				training={ training }
				clientOptions={ client_options }
			/>
		</RecordFormPage>
	)
}

export default EditTraining

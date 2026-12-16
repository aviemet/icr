import { useTranslation } from "react-i18next"

import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import { RecordDocumentsPanel } from "@/features"
import { Routes } from "@/lib"

interface EmployeeDocumentsProps {
	employee: EmployeeShowRecord
}

export function EmployeeDocuments({ employee }: EmployeeDocumentsProps) {
	const { t } = useTranslation()

	return (
		<RecordDocumentsPanel
			documents={ employee.documents }
			images={ employee.images }
			documentCreateUrl={ Routes.employeeDocuments(employee.slug) }
			documentDestroyUrl={ id => Routes.employeeDocument(employee.slug, id) }
			documentVersionUrl={ id => Routes.versionsEmployeeDocument(employee.slug, id) }
			imageCreateUrl={ Routes.employeeImages(employee.slug) }
			imageDestroyUrl={ id => Routes.employeeImage(employee.slug, id) }
			labels={ {
				images: t("views.employees.show.documents.images"),
				uploadImage: t("views.employees.show.documents.upload_image"),
				hintImage: t("views.employees.show.documents.hint_image"),
				emptyImages: t("views.employees.show.documents.empty_images"),
			} }
		/>
	)
}

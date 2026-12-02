import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Group, Image, Stack, Text, Title } from "@/components"
import { DeleteButton } from "@/components/Button"
import { CollectionAddModal, DocumentLibrary, DropzoneField } from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Documents.css"

interface EmployeeDocumentsProps {
	employee: Schema.EmployeesShow
}

export function EmployeeDocuments({ employee }: EmployeeDocumentsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const images = employee.images

	const uploadImage = (fileList: FileList | null) => {
		const file = fileList?.[0]
		if(!file) return

		router.post(Routes.employeeImages(employee.slug), {
			image: file,
		}, {
			forceFormData: true,
		})
	}

	return (
		<Stack gap="lg">
			<DocumentLibrary
				documents={ employee.documents }
				canUpdate={ canUpdate }
				createUrl={ Routes.employeeDocuments(employee.slug) }
				destroyUrl={ id => Routes.employeeDocument(employee.slug, id) }
				versionUrl={ id => Routes.versionsEmployeeDocument(employee.slug, id) }
			/>

			<Stack gap="sm">
				<Group justify="space-between" align="center" gap="sm" wrap="wrap">
					<Title order={ 4 }>
						{ t("views.employees.show.documents.images") }
						{ " " }
						<Text span size="sm" c="dimmed">{ images.length }</Text>
					</Title>
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.employees.show.documents.upload_image") }
					>
						<DropzoneField
							label={ t("views.employees.show.documents.upload_image") }
							hint={ t("views.employees.show.documents.hint_image") }
							accept="image/png,image/jpeg"
							onSelect={ uploadImage }
						/>
					</CollectionAddModal>
				</Group>
				{ images.length === 0
					? <Text size="sm" c="dimmed">{ t("views.employees.show.documents.empty_images") }</Text>
					: (
						<div className={ classes.imageGrid }>
							{ images.map(image => (
								<div key={ image.id } className={ classes.imageCard }>
									<Image src={ image.url } alt={ image.filename } w="100%" h={ 100 } fit="cover" />
									<Text size="xs" lineClamp={ 1 }>{ image.filename }</Text>
									{ canUpdate && (
										<DeleteButton
											href={ Routes.employeeImage(employee.slug, image.id) }
											label={ image.filename }
										/>
									) }
								</div>
							)) }
						</div>
					) }
			</Stack>
		</Stack>
	)
}

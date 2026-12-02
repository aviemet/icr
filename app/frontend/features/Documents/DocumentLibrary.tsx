import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Select } from "@/components/Inputs"
import { CollectionAddModal } from "@/features/RecordShow/CollectionAddModal"
import { CollectionPanel } from "@/features/RecordShow/CollectionPanel"
import { DropzoneField } from "@/features/RecordShow/DropzoneField"
import { RecordRow } from "@/features/RecordShow/RecordRow"
import { usePageProps } from "@/lib/hooks"

const ACCEPT = ".pdf,.doc,.docx,.png,.jpg,.jpeg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"

export interface DocumentLibraryRecord {
	id: string
	title: string
	download_url: string
	category?: { name: string } | null
	document_versions: Array<{
		id: string
		version_number: number
		filename: string
		download_url: string
	}>
}

interface DocumentLibraryProps {
	documents: DocumentLibraryRecord[]
	canUpdate: boolean
	createUrl: string
	destroyUrl: (id: string) => string
	versionUrl: (id: string) => string
	title?: string
}

export function DocumentLibrary({
	documents,
	canUpdate,
	createUrl,
	destroyUrl,
	versionUrl,
	title,
}: DocumentLibraryProps) {
	const { t } = useTranslation()
	const { document_categories: documentCategories = [] } = usePageProps() as {
		document_categories?: Schema.CategoriesOptions[]
	}
	const otherCategory = documentCategories.find(category => category.name === "Other")
	const [categoryId, setCategoryId] = useState(otherCategory?.id ?? documentCategories[0]?.id ?? "")

	const upload = (url: string, fileList: FileList | null, includeCategory: boolean) => {
		const file = fileList?.[0]
		if(!file) return

		router.post(url, {
			document: {
				file,
				...(includeCategory ? { category_id: categoryId } : {}),
			},
		}, {
			forceFormData: true,
		})
	}

	return (
		<CollectionPanel
			title={ title ?? t("views.documents.files") }
			count={ documents.length }
			emptyLabel={ t("views.documents.empty_files") }
			actions={ (
				<CollectionAddModal
					canUpdate={ canUpdate }
					label={ t("views.documents.upload_document") }
				>
					<Stack gap="sm">
						<Select
							label={ t("views.documents.category") }
							options={ documentCategories.map(category => ({
								value: category.id,
								label: category.name,
							})) }
							value={ categoryId }
							onChange={ value => setCategoryId(value ?? "") }
						/>
						<DropzoneField
							label={ t("views.documents.upload_document") }
							hint={ t("views.documents.hint_document") }
							accept={ ACCEPT }
							onSelect={ files => upload(createUrl, files, true) }
						/>
					</Stack>
				</CollectionAddModal>
			) }
		>
			{ documents.map(document => (
				<RecordRow
					key={ document.id }
					title={ <a href={ document.download_url }>{ document.title }</a> }
					meta={ (
						<Stack gap={ 2 }>
							{ document.category?.name && <Text size="sm" c="dimmed">{ document.category.name }</Text> }
							{ document.document_versions.map(version => (
								<Text key={ version.id } size="sm">
									<a href={ version.download_url }>
										{ t("views.documents.version_label", { version: version.version_number }) }
										{ " · " }
										{ version.filename }
									</a>
								</Text>
							)) }
						</Stack>
					) }
					actions={ canUpdate
						? (
							<Stack gap="xs" align="flex-end">
								<CollectionAddModal
									canUpdate={ canUpdate }
									label={ t("views.documents.add_version") }
									appearance="icon"
								>
									<DropzoneField
										label={ t("views.documents.add_version") }
										hint={ t("views.documents.hint_document") }
										accept={ ACCEPT }
										onSelect={ files => upload(versionUrl(document.id), files, false) }
									/>
								</CollectionAddModal>
								<DeleteButton
									href={ destroyUrl(document.id) }
									label={ document.title }
								/>
							</Stack>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}

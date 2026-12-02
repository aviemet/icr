import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Group, Image, Stack, Text, Title } from "@/components"
import { DeleteButton } from "@/components/Button"
import { CollectionAddModal, DocumentLibrary, DropzoneField } from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Documents.css"

interface ClientDocumentsProps {
	client: Schema.ClientsShow
}

export function ClientDocuments({ client }: ClientDocumentsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const images = client.images

	const uploadImage = (fileList: FileList | null) => {
		const file = fileList?.[0]
		if(!file) return

		router.post(Routes.clientImages(client.slug), {
			image: file,
		}, {
			forceFormData: true,
		})
	}

	return (
		<Stack gap="lg">
			<DocumentLibrary
				documents={ client.documents }
				canUpdate={ canUpdate }
				createUrl={ Routes.clientDocuments(client.slug) }
				destroyUrl={ id => Routes.clientDocument(client.slug, id) }
				versionUrl={ id => Routes.versionsClientDocument(client.slug, id) }
			/>

			<Stack gap="sm">
				<Group justify="space-between" align="center" gap="sm" wrap="wrap">
					<Title order={ 4 }>{ t("views.clients.show.documents.images") }</Title>
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.documents.upload_image") }
					>
						<DropzoneField
							label={ t("views.clients.show.documents.upload_image") }
							hint={ t("views.clients.show.documents.hint_image") }
							accept="image/png,image/jpeg"
							onSelect={ uploadImage }
						/>
					</CollectionAddModal>
				</Group>
				{ images.length === 0
					? <Text size="sm" c="dimmed">{ t("views.clients.show.documents.empty_images") }</Text>
					: (
						<div className={ classes.imageGrid }>
							{ images.map(image => (
								<div key={ image.id } className={ classes.imageCard }>
									<Image src={ image.url } alt={ image.filename } w="100%" h={ 100 } fit="cover" />
									<Text size="xs" lineClamp={ 1 }>{ image.filename }</Text>
									{ canUpdate && (
										<DeleteButton
											href={ Routes.clientImage(client.slug, image.id) }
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

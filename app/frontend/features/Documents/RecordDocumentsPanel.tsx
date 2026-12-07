import { router } from "@inertiajs/react"

import { Group, Image, Stack, Text, Title } from "@/components"
import { DeleteButton } from "@/components/Button"
import { useRecordCanUpdate } from "@/lib/hooks"

import { DocumentLibrary, type DocumentLibraryRecord } from "./DocumentLibrary"
import * as classes from "./RecordDocumentsPanel.css"
import { CollectionAddModal } from "../RecordShow/CollectionAddModal"
import { DropzoneField } from "../RecordShow/DropzoneField"

interface RecordDocumentsPanelProps {
	documents: DocumentLibraryRecord[]
	images: Schema.AttachmentsFile[]
	documentCreateUrl: string
	documentDestroyUrl: (id: string) => string
	documentVersionUrl: (id: string) => string
	imageCreateUrl: string
	imageDestroyUrl: (id: string) => string
	labels: {
		images: string
		uploadImage: string
		hintImage: string
		emptyImages: string
	}
}

export function RecordDocumentsPanel({
	documents,
	images,
	documentCreateUrl,
	documentDestroyUrl,
	documentVersionUrl,
	imageCreateUrl,
	imageDestroyUrl,
	labels,
}: RecordDocumentsPanelProps) {
	const canUpdate = useRecordCanUpdate()

	const uploadImage = (fileList: FileList | null) => {
		const file = fileList?.[0]
		if(!file) return

		router.post(imageCreateUrl, {
			image: file,
		}, {
			forceFormData: true,
		})
	}

	return (
		<Stack gap="lg">
			<DocumentLibrary
				documents={ documents }
				canUpdate={ canUpdate }
				createUrl={ documentCreateUrl }
				destroyUrl={ documentDestroyUrl }
				versionUrl={ documentVersionUrl }
			/>

			<Stack gap="sm">
				<Group justify="space-between" align="center" gap="sm" wrap="wrap">
					<Title order={ 4 }>
						{ labels.images }
						{ " " }
						<Text span size="sm" c="dimmed">{ images.length }</Text>
					</Title>
					<CollectionAddModal canUpdate={ canUpdate } label={ labels.uploadImage }>
						<DropzoneField
							label={ labels.uploadImage }
							hint={ labels.hintImage }
							accept="image/png,image/jpeg"
							onSelect={ uploadImage }
						/>
					</CollectionAddModal>
				</Group>
				{ images.length === 0
					? <Text size="sm" c="dimmed">{ labels.emptyImages }</Text>
					: (
						<div className={ classes.imageGrid }>
							{ images.map(image => (
								<div key={ image.id } className={ classes.imageCard }>
									<Image src={ image.url } alt={ image.filename } w="100%" h={ 100 } fit="cover" />
									<Text size="xs" lineClamp={ 1 }>{ image.filename }</Text>
									{ canUpdate && (
										<DeleteButton href={ imageDestroyUrl(image.id) } label={ image.filename } />
									) }
								</div>
							)) }
						</div>
					) }
			</Stack>
		</Stack>
	)
}

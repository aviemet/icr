import { useTranslation } from "react-i18next"

import { RecordDocumentsPanel } from "@/features"
import { Routes } from "@/lib"

interface ClientDocumentsProps {
	client: Schema.ClientsShow
}

export function ClientDocuments({ client }: ClientDocumentsProps) {
	const { t } = useTranslation()

	return (
		<RecordDocumentsPanel
			documents={ client.documents }
			images={ client.images }
			documentCreateUrl={ Routes.clientDocuments(client.slug) }
			documentDestroyUrl={ id => Routes.clientDocument(client.slug, id) }
			documentVersionUrl={ id => Routes.versionsClientDocument(client.slug, id) }
			imageCreateUrl={ Routes.clientImages(client.slug) }
			imageDestroyUrl={ id => Routes.clientImage(client.slug, id) }
			labels={ {
				images: t("views.clients.show.documents.images"),
				uploadImage: t("views.clients.show.documents.upload_image"),
				hintImage: t("views.clients.show.documents.hint_image"),
				emptyImages: t("views.clients.show.documents.empty_images"),
			} }
		/>
	)
}

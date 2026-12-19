import { useTranslation } from "react-i18next"

import { Button, Modal } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"

import { MatchingTagFormModalBody } from "./MatchingTagFormModalBody"
import { MatchingTagsTable } from "./MatchingTagsTable"

interface MatchingTagsProps {
	matchingTags: Schema.MatchingTagsIndex[]
}

export function MatchingTags({ matchingTags }: MatchingTagsProps) {
	const { t } = useTranslation()

	return (
		<FormBand
			title={ t("views.settings.matching_tags.existing_title") }
			description={ t("views.settings.matching_tags.existing_description") }
			actions={ (
				<Modal
					title={ t("views.settings.matching_tags.form_title_create") }
					trigger={ (
						<Button size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> }>
							{ t("views.settings.matching_tags.add") }
						</Button>
					) }
				>
					<MatchingTagFormModalBody />
				</Modal>
			) }
		>
			<MatchingTagsTable matchingTags={ matchingTags } />
		</FormBand>
	)
}

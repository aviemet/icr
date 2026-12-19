import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { MatchingTags } from "@/domains/Settings/MatchingTags"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBandStack } from "@/features"
import { withLayout } from "@/lib"

interface MatchingTagsSettingsProps {
	matching_tags: Schema.MatchingTagsIndex[]
}

const MatchingTagsSettings = ({ matching_tags }: MatchingTagsSettingsProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.matching_tags.title") }
				description={ t("views.settings.matching_tags.description") }
			/>
			<FormBandStack>
				<MatchingTags matchingTags={ matching_tags } />
			</FormBandStack>
		</Box>
	)
}

export default withLayout(MatchingTagsSettings, "settings")

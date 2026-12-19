import { useTranslation } from "react-i18next"

import { MultiSelect } from "@/components/Inputs"

import { matchingTagSelectOptions } from "./matchingTagSelectOptions"

interface MatchingTagsInputProps {
	name: string
	label: string
	options: Schema.MatchingTagsOptions[]
	currentTags: Schema.MatchingTagsOptions[]
}

export function MatchingTagsInput({ name, label, options, currentTags }: MatchingTagsInputProps) {
	const { t } = useTranslation()

	return (
		<MultiSelect
			name={ name }
			label={ label }
			options={ matchingTagSelectOptions(
				options,
				currentTags,
				tagName => t("views.common.matching_tags.archived_option", { name: tagName }),
			) }
			searchable
			clearable
		/>
	)
}

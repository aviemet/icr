import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Switch, Textarea, TextInput } from "@/components/Inputs"
import { Routes, type HTTPVerb } from "@/lib"

type MatchingTagFormData = {
	matching_tag: {
		name: string
		description: string
		active: boolean
	}
}

interface MatchingTagFormProps {
	matchingTag?: Schema.MatchingTagsIndex
	onCancel: () => void
}

export function MatchingTagForm({ matchingTag, onCancel }: MatchingTagFormProps) {
	const { t } = useTranslation()
	const action = matchingTag
		? Routes.settingsMatchingTag(matchingTag.slug)
		: Routes.settingsMatchingTags()
	const method: HTTPVerb = matchingTag ? "patch" : "post"
	const initialData: MatchingTagFormData = {
		matching_tag: {
			name: matchingTag?.name ?? "",
			description: matchingTag?.description ?? "",
			active: matchingTag?.active ?? true,
		},
	}

	return (
		<Form<MatchingTagFormData>
			action={ action }
			method={ method }
			initialData={ initialData }
			railsAttributes={ false }
			onSuccess={ onCancel }
		>
			<Stack>
				<TextInput
					name="matching_tag.name"
					label={ t("views.settings.matching_tags.name") }
					required
				/>
				<Textarea
					name="matching_tag.description"
					label={ t("views.settings.matching_tags.description_label") }
					minRows={ 2 }
				/>
				{ matchingTag && (
					<Switch
						name="matching_tag.active"
						label={ t("views.settings.matching_tags.active") }
						description={ t("views.settings.matching_tags.active_description") }
					/>
				) }
				<Group>
					<Submit>
						{ matchingTag
							? t("views.settings.matching_tags.save_update")
							: t("views.settings.matching_tags.save_create") }
					</Submit>
					<Button variant="subtle" onClick={ onCancel }>
						{ t("views.settings.matching_tags.cancel") }
					</Button>
				</Group>
			</Stack>
		</Form>
	)
}

import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { ShowEditPanel } from "@/features/RecordShow"

import { MatchingTagBadges } from "./MatchingTagBadges"
import { MatchingTagsInput } from "./MatchingTagsInput"

interface MatchingTagsPanelProps {
	title: string
	emptyLabel: string
	action: string
	paramKey: string
	tags: Schema.MatchingTagsOptions[]
	options: Schema.MatchingTagsOptions[]
	canUpdate: boolean
	editing: boolean
	onEdit: () => void
	onCancel: () => void
}

export function MatchingTagsPanel({
	title,
	emptyLabel,
	action,
	paramKey,
	tags,
	options,
	canUpdate,
	editing,
	onEdit,
	onCancel,
}: MatchingTagsPanelProps) {
	const { t } = useTranslation()

	return (
		<ShowEditPanel
			title={ title }
			canUpdate={ canUpdate }
			editing={ editing }
			onEdit={ onEdit }
			onCancel={ onCancel }
			view={ <MatchingTagBadges tags={ tags } emptyLabel={ emptyLabel } /> }
			edit={ (
				<Form
					action={ action }
					method="put"
					onSuccess={ onCancel }
					initialData={ { [paramKey]: { matching_tag_ids: tags.map(tag => tag.id) } } }
				>
					<MatchingTagsInput
						name={ `${paramKey}.matching_tag_ids` }
						label={ title }
						options={ options }
						currentTags={ tags }
					/>
					<Group justify="flex-end" mt="md">
						<Submit>{ t("views.common.actions.save") }</Submit>
					</Group>
				</Form>
			) }
		/>
	)
}

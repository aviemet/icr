import { useTranslation } from "react-i18next"

import { ActionIcon, Group, Text, Tooltip } from "@/components"
import { TrashIcon } from "@/components/Icons"

import { ChannelToggles } from "./ChannelToggles"

interface RecipientRowProps {
	name: string
	label: string
	lockedBell: boolean
	onRemove: () => void
}

export function RecipientRow({ name, label, lockedBell, onRemove }: RecipientRowProps) {
	const { t } = useTranslation()
	const removeLabel = t("views.settings.notifications.remove_recipient", { recipient: label })

	return (
		<Group justify="space-between" wrap="nowrap">
			<Text size="sm">{ label }</Text>
			<Group gap="xs" wrap="nowrap">
				<ChannelToggles name={ `${name}.channels` } lockedBell={ lockedBell } />
				<Tooltip label={ removeLabel }>
					<ActionIcon size="lg" variant="subtle" color="red" aria-label={ removeLabel } onClick={ onRemove }>
						<TrashIcon />
					</ActionIcon>
				</Tooltip>
			</Group>
		</Group>
	)
}

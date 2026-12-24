import { useTranslation } from "react-i18next"

import { ActionIcon, Group, Stack, Text, Tooltip } from "@/components"
import { useFormField, useFormFieldError } from "@/components/Form"
import { EmailIcon, NotificationIcon, SmsIcon } from "@/components/Icons"

import { NOTIFICATION_CHANNELS, type NotificationChannel } from "./notificationChannels"

const CHANNEL_ICONS: Record<NotificationChannel, React.ReactNode> = {
	bell: <NotificationIcon />,
	email: <EmailIcon />,
	sms: <SmsIcon />,
}

interface ChannelTogglesProps {
	name: string
	lockedBell: boolean
}

export function ChannelToggles({ name, lockedBell }: ChannelTogglesProps) {
	const { t } = useTranslation()
	const [fieldValue, setFieldValue] = useFormField(name)
	const error = useFormFieldError(name)
	const selected = Array.isArray(fieldValue) ? fieldValue.map(String) : []

	const toggle = (channel: NotificationChannel) => {
		setFieldValue(selected.includes(channel)
			? selected.filter(value => value !== channel)
			: [...selected, channel])
	}

	return (
		<Stack gap={ 4 } align="flex-end">
			<Group gap="xs" justify="flex-end">
				{ NOTIFICATION_CHANNELS.map(channel => {
					const label = t(`views.settings.notifications.channels.${channel}`)
					const locked = channel === "bell" && lockedBell
					const active = selected.includes(channel)

					return (
						<Tooltip key={ channel } label={ locked ? t("views.settings.notifications.locked_bell") : label }>
							<ActionIcon
								size="lg"
								variant={ active ? "filled" : "default" }
								aria-label={ label }
								aria-pressed={ active }
								aria-disabled={ locked }
								onClick={ locked ? undefined : () => toggle(channel) }
							>
								{ CHANNEL_ICONS[channel] }
							</ActionIcon>
						</Tooltip>
					)
				}) }
			</Group>
			{ error && <Text size="xs" c="red">{ error }</Text> }
		</Stack>
	)
}

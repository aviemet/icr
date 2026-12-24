import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { Form } from "@/components/Form"
import { CheckboxGroup } from "@/components/Inputs"
import { USER_MUTABLE_CHANNELS } from "@/domains/Settings/Notifications/notificationChannels"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandSection, FormBandStack } from "@/features"
import { Routes } from "@/lib"

interface NotificationPreferencesFormProps {
	rules: Schema.NotificationRulesIndex[]
	receivedChannels: Record<string, string[]>
}

export function NotificationPreferencesForm({ rules, receivedChannels }: NotificationPreferencesFormProps) {
	const { t } = useTranslation()

	const initialData = useMemo(() => ({
		received_channels: Object.fromEntries(rules.map(rule => [rule.key, receivedChannels[rule.key] ?? []])),
	}), [rules, receivedChannels])

	return (
		<Form
			action={ Routes.settingsUserNotifications() }
			method="patch"
			initialData={ initialData }
			railsAttributes={ false }
		>
			<SettingsPageHeader
				title={ t("views.settings.user.notifications.title") }
				description={ t("views.settings.user.notifications.description") }
				actions={ rules.length > 0 ? <SettingsSaveButton /> : undefined }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.user.notifications.band_title") }
					description={ t("views.settings.user.notifications.band_description") }
				>
					{ rules.length === 0 && <Text c="dimmed" size="sm">{ t("views.settings.user.notifications.empty") }</Text> }
					{ rules.map((rule, index) => (
						<FormBandSection
							key={ rule.key }
							divided={ index > 0 }
							title={ t(`views.settings.notifications.rules.${rule.key}.label`) }
							description={ t(`views.settings.notifications.rules.${rule.key}.description`) }
						>
							<CheckboxGroup
								name={ `received_channels.${rule.key}` }
								options={ USER_MUTABLE_CHANNELS.filter(channel => rule.offered_channels.includes(channel)).map(channel => ({
									value: channel,
									label: t(`views.settings.notifications.channels.${channel}`),
								})) }
							/>
						</FormBandSection>
					)) }
				</FormBand>
			</FormBandStack>
		</Form>
	)
}

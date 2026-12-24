import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Form } from "@/components/Form"
import { Switch } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { type RecipientFormValues } from "./notificationRecipients"
import { RuleRow } from "./RuleRow"

interface NotificationsFormProps {
	rules: Schema.NotificationRulesIndex[]
	jobTitleOptions: Schema.EmployeeJobTitlesOptions[]
}

interface RuleFormValues {
	enabled: boolean
	recipients: RecipientFormValues[]
}

export function NotificationsForm({ rules, jobTitleOptions }: NotificationsFormProps) {
	const { t } = useTranslation()

	const initialData = useMemo(() => ({
		rules: Object.fromEntries(rules.map((rule): [string, RuleFormValues] => [rule.key, {
			enabled: rule.enabled,
			recipients: rule.recipients.map(recipient => ({
				relationship: recipient.relationship,
				job_title_id: recipient.job_title_id,
				channels: recipient.channels,
			})),
		}])),
	}), [rules])

	const groups = useMemo(() => [...new Set(rules.map(rule => rule.group))], [rules])

	const titleOptions = useMemo(
		() => jobTitleOptions.map(jobTitle => ({ value: jobTitle.id, label: jobTitle.name })),
		[jobTitleOptions],
	)

	return (
		<Form
			action={ Routes.settingsNotifications() }
			method="patch"
			initialData={ initialData }
			railsAttributes={ false }
		>
			<SettingsPageHeader
				title={ t("views.settings.notifications.title") }
				description={ t("views.settings.notifications.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				{ groups.map(group => {
					const groupRules = rules.filter(rule => rule.group === group)
					const singleRule = groupRules.length === 1 ? groupRules[0] : null

					return (
						<FormBand
							key={ group }
							title={ t(`views.settings.notifications.groups.${group}.title`) }
							description={ t(`views.settings.notifications.groups.${group}.description`) }
							actions={ singleRule
								? (
									<Switch
										name={ `rules.${singleRule.key}.enabled` }
										label={ t("views.settings.notifications.enabled") }
										labelPosition="left"
										wrapper={ false }
									/>
								)
								: undefined }
						>
							{ groupRules.map((rule, index) => (
								<RuleRow
									key={ rule.key }
									rule={ rule }
									jobTitleOptions={ titleOptions }
									divided={ index > 0 }
									showEnabled={ !singleRule }
								/>
							)) }
						</FormBand>
					)
				}) }
			</FormBandStack>
		</Form>
	)
}

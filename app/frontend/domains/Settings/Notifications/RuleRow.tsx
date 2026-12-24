import { useTranslation } from "react-i18next"

import { Switch } from "@/components/Inputs"
import { FormBandSection } from "@/features"

import { type RecipientTargetOption } from "./notificationRecipients"
import { RecipientList } from "./RecipientList"

interface RuleRowProps {
	rule: Schema.NotificationRulesIndex
	jobTitleOptions: RecipientTargetOption[]
	divided: boolean
	showEnabled: boolean
}

export function RuleRow({ rule, jobTitleOptions, divided, showEnabled }: RuleRowProps) {
	const { t } = useTranslation()
	const fieldPrefix = `rules.${rule.key}`

	return (
		<FormBandSection
			divided={ divided }
			title={ t(`views.settings.notifications.rules.${rule.key}.label`) }
			description={ t(`views.settings.notifications.rules.${rule.key}.description`) }
			titleAside={ showEnabled
				? (
					<Switch name={ `${fieldPrefix}.enabled` } aria-label={ t("views.settings.notifications.enabled") } />
				)
				: undefined }
		>
			<RecipientList
				name={ `${fieldPrefix}.recipients` }
				allowedRelationships={ rule.allowed_relationships }
				jobTitleOptions={ jobTitleOptions }
				lockedBell={ rule.locked_bell }
			/>
		</FormBandSection>
	)
}

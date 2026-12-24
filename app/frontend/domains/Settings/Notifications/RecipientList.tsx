import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { useFormFieldContext } from "@/components/Form"
import { Select } from "@/components/Inputs"

import {
	jobTitleTarget,
	recipientFromTarget,
	recipientsFromField,
	recipientTarget,
	relationshipTarget,
	type RecipientTargetOption,
} from "./notificationRecipients"
import { RecipientRow } from "./RecipientRow"

interface RecipientListProps {
	name: string
	allowedRelationships: string[]
	jobTitleOptions: RecipientTargetOption[]
	lockedBell: boolean
}

export function RecipientList({ name, allowedRelationships, jobTitleOptions, lockedBell }: RecipientListProps) {
	const { t } = useTranslation()
	const { getValue, setValue } = useFormFieldContext()
	const recipients = recipientsFromField(getValue(name))
	const selectedTargets = new Set(recipients.map(recipientTarget))

	const relationshipOptions = allowedRelationships.map(relationship => ({
		value: relationshipTarget(relationship),
		label: t(`views.settings.notifications.relationships.${relationship}`),
	}))
	const titleOptions = jobTitleOptions.map(option => ({ value: jobTitleTarget(option.value), label: option.label }))
	const labelsByTarget = new Map([...relationshipOptions, ...titleOptions].map(option => [option.value, option.label]))

	const addOptions = [
		{
			group: t("views.settings.notifications.relationships_group"),
			items: relationshipOptions.filter(option => !selectedTargets.has(option.value)),
		},
		{
			group: t("views.settings.notifications.job_titles"),
			items: titleOptions.filter(option => !selectedTargets.has(option.value)),
		},
	].filter(group => group.items.length > 0)

	const addRecipient = (target: string | null) => {
		if(!target) return
		setValue(name, [...recipients, recipientFromTarget(target)])
	}

	const removeRecipient = (removeIndex: number) => {
		setValue(name, recipients.filter((_, index) => index !== removeIndex))
	}

	return (
		<Stack gap="xs">
			{ recipients.length === 0 && (
				<Text size="sm" c="dimmed">{ t("views.settings.notifications.no_recipients") }</Text>
			) }
			{ recipients.map((recipient, index) => {
				const target = recipientTarget(recipient)

				return (
					<RecipientRow
						key={ target }
						name={ `${name}.${index}` }
						label={ labelsByTarget.get(target) ?? target }
						lockedBell={ lockedBell }
						onRemove={ () => removeRecipient(index) }
					/>
				)
			}) }
			{ addOptions.length > 0 && (
				<Select
					aria-label={ t("views.settings.notifications.add_recipient") }
					placeholder={ t("views.settings.notifications.add_recipient") }
					options={ addOptions }
					value={ null }
					onChange={ addRecipient }
					searchable
					maw={ 320 }
				/>
			) }
		</Stack>
	)
}

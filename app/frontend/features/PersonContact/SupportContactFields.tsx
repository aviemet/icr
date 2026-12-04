import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { Checkbox, NumberInput, Select, TextInput, Textarea } from "@/components/Inputs"

interface SupportContactFieldsProps {
	submitLabel: string
	relationshipOptions: { value: string, label: string }[]
}

export function SupportContactFields({
	submitLabel,
	relationshipOptions,
}: SupportContactFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name="support_contact.person.first_name"
				label={ t("views.common.person.first_name") }
				required
			/>
			<TextInput
				name="support_contact.person.last_name"
				label={ t("views.common.person.last_name") }
				required
			/>
			<Select
				name="support_contact.relationship"
				label={ t("views.common.person_contact.relationship") }
				options={ relationshipOptions }
			/>
			<NumberInput
				name="support_contact.priority"
				label={ t("views.common.person_contact.priority") }
				min={ 1 }
			/>
			<Checkbox
				name="support_contact.is_emergency"
				label={ t("views.common.person_contact.emergency_contact") }
			/>
			<TextInput
				name="support_contact.person.contact.phones[0].number"
				label={ t("views.common.person_contact.phone") }
			/>
			<Textarea
				name="support_contact.notes"
				label={ t("views.common.person_contact.notes") }
				minRows={ 2 }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { Checkbox, NumberInput, Select, TextInput, Textarea } from "@/components/Inputs"

const RELATIONSHIP_VALUES = [
	"emergency",
	"family",
	"guardian",
	"conservator",
	"authorized_rep",
	"other",
] as const

interface SupportContactFieldsProps {
	submitLabel: string
}

export function SupportContactFields({ submitLabel }: SupportContactFieldsProps) {
	const { t } = useTranslation()

	const relationshipOptions = RELATIONSHIP_VALUES.map(value => ({
		value,
		label: t(`views.clients.show.contacts.relationships.${value}`),
	}))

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
				label={ t("views.clients.show.contacts.relationship") }
				options={ relationshipOptions }
			/>
			<NumberInput
				name="support_contact.priority"
				label={ t("views.clients.show.contacts.priority") }
				min={ 1 }
			/>
			<Checkbox
				name="support_contact.is_emergency"
				label={ t("views.clients.show.contacts.emergency_contact") }
			/>
			<TextInput
				name="support_contact.person.contact.phones[0].number"
				label={ t("views.clients.show.contacts.phone") }
			/>
			<Textarea
				name="support_contact.notes"
				label={ t("views.clients.show.contacts.notes") }
				minRows={ 2 }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

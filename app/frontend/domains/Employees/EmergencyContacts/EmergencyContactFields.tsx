import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { NumberInput, TextInput, Textarea } from "@/components/Inputs"

interface EmergencyContactFieldsProps {
	submitLabel: string
}

export function EmergencyContactFields({ submitLabel }: EmergencyContactFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name="emergency_contact.person.first_name"
				label={ t("views.common.person.first_name") }
				required
			/>
			<TextInput
				name="emergency_contact.person.last_name"
				label={ t("views.common.person.last_name") }
				required
			/>
			<TextInput
				name="emergency_contact.relationship"
				label={ t("views.employees.show.contacts.relationship") }
				placeholder={ t("views.employees.show.contacts.relationship_placeholder") }
			/>
			<NumberInput
				name="emergency_contact.priority"
				label={ t("views.common.person_contact.priority") }
				min={ 1 }
			/>
			<TextInput
				name="emergency_contact.person.contact.phones[0].number"
				label={ t("views.common.person_contact.phone") }
			/>
			<TextInput
				name="emergency_contact.person.contact.emails[0].email"
				label={ t("views.common.person_contact.email") }
			/>
			<Textarea
				name="emergency_contact.notes"
				label={ t("views.common.person_contact.notes") }
				minRows={ 2 }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

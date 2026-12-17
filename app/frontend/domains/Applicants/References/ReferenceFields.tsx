import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { NumberInput, TextInput, Textarea } from "@/components/Inputs"

interface ReferenceFieldsProps {
	submitLabel: string
}

export function ReferenceFields({ submitLabel }: ReferenceFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name="reference.person.first_name"
				label={ t("views.common.person.first_name") }
				required
			/>
			<TextInput
				name="reference.person.last_name"
				label={ t("views.common.person.last_name") }
				required
			/>
			<TextInput
				name="reference.relationship"
				label={ t("views.applicants.references.relationship") }
				placeholder={ t("views.applicants.references.relationship_placeholder") }
			/>
			<NumberInput
				name="reference.priority"
				label={ t("views.common.person_contact.priority") }
				min={ 1 }
			/>
			<TextInput
				name="reference.person.contact.phones[0].number"
				label={ t("views.common.person_contact.phone") }
			/>
			<TextInput
				name="reference.person.contact.emails[0].email"
				label={ t("views.common.person_contact.email") }
			/>
			<Textarea
				name="reference.notes"
				label={ t("views.common.person_contact.notes") }
				minRows={ 2 }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

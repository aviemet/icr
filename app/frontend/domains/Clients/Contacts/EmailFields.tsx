import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"

interface EmailFieldsProps {
	submitLabel: string
}

export function EmailFields({ submitLabel }: EmailFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name="client.person.contact.emails[0].name"
				label={ t("views.common.contact.label") }
				required
			/>
			<TextInput
				name="client.person.contact.emails[0].email"
				label={ t("views.common.contact.email") }
				required
			/>
			<CategoriesDropdown
				name="client.person.contact.emails[0].category_id"
				categoryType="Contact::Email"
				label={ t("views.common.contact.category") }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"

import { contactFieldName, type PersonContactRoot } from "./contactUpdate"

interface PhoneFieldsProps {
	root: PersonContactRoot
	submitLabel: string
}

export function PhoneFields({ root, submitLabel }: PhoneFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name={ contactFieldName(root, "phones", "name") }
				label={ t("views.common.contact.label") }
				required
			/>
			<TextInput
				name={ contactFieldName(root, "phones", "number") }
				label={ t("views.common.contact.number") }
				required
			/>
			<CategoriesDropdown
				name={ contactFieldName(root, "phones", "category_id") }
				categoryType="Contact::Phone"
				label={ t("views.common.contact.category") }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

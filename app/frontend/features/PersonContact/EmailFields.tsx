import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"

import { contactFieldName, type PersonContactRoot } from "./contactUpdate"

interface EmailFieldsProps {
	root: PersonContactRoot
	submitLabel: string
}

export function EmailFields({ root, submitLabel }: EmailFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name={ contactFieldName(root, "emails", "name") }
				label={ t("views.common.contact.label") }
				required
			/>
			<TextInput
				name={ contactFieldName(root, "emails", "email") }
				label={ t("views.common.contact.email") }
				required
			/>
			<CategoriesDropdown
				name={ contactFieldName(root, "emails", "category_id") }
				categoryType="Contact::Email"
				label={ t("views.common.contact.category") }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}

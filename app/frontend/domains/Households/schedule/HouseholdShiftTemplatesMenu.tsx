import { useTranslation } from "react-i18next"

import { Button, Menu } from "@/components"
import { Routes } from "@/lib"

interface HouseholdShiftTemplatesMenuProps {
	memberships: Schema.HouseholdsClientsPersisted[]
}

export function HouseholdShiftTemplatesMenu({ memberships }: HouseholdShiftTemplatesMenuProps) {
	const { t } = useTranslation()

	if(memberships.length === 0) return null

	return (
		<Menu position="bottom-end">
			<Menu.Target>
				<Button variant="default">{ t("views.shift_templates.index.title") }</Button>
			</Menu.Target>
			<Menu.Dropdown>
				{ memberships.map(membership => (
					<Menu.Link
						key={ membership.id }
						href={ Routes.client(membership.client.slug, { tab: "templates" }) }
					>
						{ membership.client.full_name }
					</Menu.Link>
				)) }
			</Menu.Dropdown>
		</Menu>
	)
}

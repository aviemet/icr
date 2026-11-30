import { Avatar, UnstyledButton } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Menu } from "@/components"

export function AvatarMenu() {
	const { t } = useTranslation()

	return (
		<Menu>
			<Menu.Target>
				<UnstyledButton aria-label={ t("views.common.layout.user_menu") }>
					<Avatar
						radius="xl"
						color="primary"
						variant="filled"
					/>
				</UnstyledButton>
			</Menu.Target>

			<Menu.Dropdown>
			</Menu.Dropdown>
		</Menu>
	)
}

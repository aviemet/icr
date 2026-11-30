import { ActionIcon, ActionIconProps, useMantineColorScheme } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { SunIcon, MoonStarsIcon } from "@/components/Icons"

interface ToggleColorSchemeButtonProps
	extends
	ActionIconProps {
	leftSection?: React.ReactNode
	rightSection?: React.ReactNode
}

export function ToggleColorSchemeButton({ leftSection, rightSection, ...props }: ToggleColorSchemeButtonProps) {
	const { t } = useTranslation()
	const { colorScheme, toggleColorScheme } = useMantineColorScheme()

	const iconProps = { size: 18 }

	return (
		<ActionIcon
			color={ colorScheme === "dark" ? "light" : "dark" }
			onClick={ () => toggleColorScheme() }
			title={ t("views.common.layout.toggle_color_scheme") }
			style={ { display: "inline-flex" } }
			aria-label={ t("views.common.layout.toggle_color_scheme") }
			size="sm"
			{ ...props }
		>
			{ leftSection && leftSection }
			{ colorScheme === "dark" ? <SunIcon { ...iconProps } /> : <MoonStarsIcon { ...iconProps } /> }
			{ rightSection && rightSection }
		</ActionIcon>
	)
}

import { type ButtonProps } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Button } from "@/components"
import { useSlotProps } from "@/components/Form"

interface SettingsSaveButtonProps extends ButtonProps {
	children?: React.ReactNode
}

export function SettingsSaveButton({
	children,
	disabled,
	...props
}: SettingsSaveButtonProps) {
	const { t } = useTranslation()
	const slotProps = useSlotProps()
	const label = children ?? t("views.settings.save")
	const isDisabled = Boolean(disabled) || Boolean(slotProps?.processing) || !slotProps?.isDirty

	return (
		<Button
			type="submit"
			size="sm"
			{ ...props }
			disabled={ isDisabled }
		>
			{ slotProps?.processing ? t("views.settings.saving") : label }
		</Button>
	)
}

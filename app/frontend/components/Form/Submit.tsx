import { Flex, type ButtonProps } from "@mantine/core"
import React from "react"
import { useTranslation } from "react-i18next"

import { Button, Link } from "@/components"

import { useSlotProps } from "./formFieldUtils"

export interface SubmitProps extends ButtonProps {
	children: React.ReactNode
	cancelRoute?: string
	ref?: React.Ref<HTMLButtonElement>
}

export function Submit({
	children,
	cancelRoute,
	style,
	ref,
	...props
}: SubmitProps) {
	const { t } = useTranslation()
	const slotProps = useSlotProps()

	return (
		<Flex gap="md" className="submit">
			<Button
				type="submit"
				disabled={ slotProps?.processing }
				style={ [{ flex: 1 }, style] }
				ref={ ref }
				{ ...props }
			>
				{ slotProps?.processing ? t("views.common.actions.saving") : children }
			</Button>
			{ cancelRoute && (
				<Link mt={ 10 } href={ cancelRoute } as="button">{ t("views.common.actions.cancel") }</Link>
			) }
		</Flex>
	)
}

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
		<Flex gap="md" align="center" className="submit">
			{ cancelRoute && (
				<Link
					href={ cancelRoute }
					as="button"
					buttonProps={ { variant: "default" } }
				>
					{ t("views.common.actions.cancel") }
				</Link>
			) }
			<Button
				type="submit"
				disabled={ slotProps?.processing }
				style={ style }
				ref={ ref }
				{ ...props }
			>
				{ slotProps?.processing ? t("views.common.actions.saving") : children }
			</Button>
		</Flex>
	)
}

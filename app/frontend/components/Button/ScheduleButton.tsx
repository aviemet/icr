import { type ReactNode } from "react"

import { ActionIcon, Link, Tooltip } from "@/components"
import { CalendarIcon } from "@/components/Icons"

import * as classes from "./IconActionButton.css"

interface ScheduleButtonProps {
	href: string
	label?: string
	appearance?: "icon" | "button"
	icon?: ReactNode
}

export function ScheduleButton({
	href,
	label = "Schedule",
	appearance = "icon",
	icon = <CalendarIcon size={ 14 } />,
}: ScheduleButtonProps) {
	const usedLabel = label

	if(appearance === "button") {
		return (
			<Link
				href={ href }
				as="button"
				buttonProps={ {
					variant: "light",
					size: "sm",
					leftSection: icon,
				} }
			>
				{ usedLabel }
			</Link>
		)
	}

	return (
		<Tooltip
			withArrow
			label={ usedLabel }
			position="left"
			transitionProps={ { transition: "fade" } }
		>
			<ActionIcon
				component={ Link }
				href={ href }
				variant="transparent"
				aria-label={ usedLabel }
				className={ classes.iconAction }
			>
				{ icon }
			</ActionIcon>
		</Tooltip>
	)
}

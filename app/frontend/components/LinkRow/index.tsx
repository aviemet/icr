import { Box } from "@mantine/core"
import clsx from "clsx"
import { type ReactNode } from "react"


import { Link } from "@/components/Link"

import * as classes from "./LinkRow.css"

export interface LinkRowProps {
	href?: string
	className?: string
	children: ReactNode
}

export function LinkRow({ href, className, children }: LinkRowProps) {
	if(href) {
		return (
			<Link href={ href } underline="never" c="inherit" className={ clsx(classes.surface, classes.link, className) }>
				{ children }
			</Link>
		)
	}

	return (
		<Box className={ className }>
			{ children }
		</Box>
	)
}

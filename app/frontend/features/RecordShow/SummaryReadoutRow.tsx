import clsx from "clsx"

import { Box, Link } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummaryReadoutRowProps {
	label: React.ReactNode
	value: React.ReactNode
	href?: string
	alert?: boolean
	className?: string
}

export function SummaryReadoutRow({
	label,
	value,
	href,
	alert = false,
	className,
}: SummaryReadoutRowProps) {
	const valueClassName = clsx(classes.readoutValue, alert && classes.readoutValueAlert)

	return (
		<Box className={ clsx(classes.readoutRow, className) }>
			<span className={ classes.readoutLabel }>{ label }</span>
			{ href
				? (
					<Link href={ href } className={ clsx(valueClassName, classes.readoutLink) }>
						{ value }
					</Link>
				)
				: (
					<span className={ valueClassName }>
						{ value }
					</span>
				) }
		</Box>
	)
}

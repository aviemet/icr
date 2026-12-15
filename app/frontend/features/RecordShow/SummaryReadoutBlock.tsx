import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummaryReadoutBlockProps {
	heading?: React.ReactNode
	children: React.ReactNode
	className?: string
}

export function SummaryReadoutBlock({ heading, children, className }: SummaryReadoutBlockProps) {
	return (
		<Box className={ clsx(classes.readoutBlock, className) }>
			{ heading !== undefined && heading !== null && (
				<span className={ classes.readoutHeading }>{ heading }</span>
			) }
			{ children }
		</Box>
	)
}

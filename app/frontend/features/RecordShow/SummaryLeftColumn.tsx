import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummaryLeftColumnProps {
	children: React.ReactNode
	className?: string
}

export function SummaryLeftColumn({ children, className }: SummaryLeftColumnProps) {
	return (
		<Box className={ clsx(classes.leftColumn, className) }>
			{ children }
		</Box>
	)
}

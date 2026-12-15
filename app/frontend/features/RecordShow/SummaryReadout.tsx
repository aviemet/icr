import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummaryReadoutProps {
	children: React.ReactNode
	className?: string
}

export function SummaryReadout({ children, className }: SummaryReadoutProps) {
	return (
		<Box className={ clsx(classes.readout, className) }>
			{ children }
		</Box>
	)
}

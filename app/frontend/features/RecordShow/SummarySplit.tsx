import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummarySplitProps {
	children: React.ReactNode
	equal?: boolean
	className?: string
}

export function SummarySplit({ children, equal = false, className }: SummarySplitProps) {
	return (
		<Box className={ clsx(equal ? classes.splitEqual : classes.split, className) }>
			{ children }
		</Box>
	)
}

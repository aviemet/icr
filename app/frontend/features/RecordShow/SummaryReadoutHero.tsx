import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummaryReadoutHeroProps {
	label: React.ReactNode
	value: React.ReactNode
	className?: string
}

export function SummaryReadoutHero({ label, value, className }: SummaryReadoutHeroProps) {
	return (
		<Box className={ clsx(classes.readoutHero, className) }>
			<span className={ classes.readoutHeroLabel }>{ label }</span>
			<span className={ classes.readoutHeroValue }>{ value }</span>
		</Box>
	)
}

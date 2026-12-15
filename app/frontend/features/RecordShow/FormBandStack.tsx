import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./FormBand.css"

export interface FormBandStackProps {
	children: React.ReactNode
	className?: string
}

export function FormBandStack({ children, className }: FormBandStackProps) {
	return (
		<Box className={ clsx(classes.stack, className) }>
			{ children }
		</Box>
	)
}

import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./FormBandSection.css"

export interface FormBandSectionProps {
	title: string
	description?: string
	aside?: React.ReactNode
	divided?: boolean
	children: React.ReactNode
	className?: string
}

export function FormBandSection({ title, description, aside, divided = false, children, className }: FormBandSectionProps) {
	return (
		<section className={ clsx(classes.section, { [classes.divided]: divided }, className) }>
			<Box className={ clsx(classes.heading) }>
				<Box className={ clsx(classes.title) }>{ title }</Box>
				{ description && <Box className={ clsx(classes.description) }>{ description }</Box> }
				{ aside }
			</Box>
			<Box className={ clsx(classes.body) }>{ children }</Box>
		</section>
	)
}

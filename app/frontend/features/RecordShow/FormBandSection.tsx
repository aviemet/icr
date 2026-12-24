import clsx from "clsx"

import { Box, Group } from "@/components"

import * as classes from "./FormBandSection.css"

export interface FormBandSectionProps {
	title: string
	description?: string
	titleAside?: React.ReactNode
	aside?: React.ReactNode
	divided?: boolean
	children: React.ReactNode
	className?: string
}

export function FormBandSection({ title, description, titleAside, aside, divided = false, children, className }: FormBandSectionProps) {
	return (
		<section className={ clsx(classes.section, { [classes.divided]: divided }, className) }>
			<Box className={ clsx(classes.heading) }>
				{ titleAside
					? (
						<Group justify="space-between" align="center" gap="sm" wrap="nowrap">
							<Box className={ clsx(classes.title) }>{ title }</Box>
							{ titleAside }
						</Group>
					)
					: (
						<Box className={ clsx(classes.title) }>{ title }</Box>
					) }
				{ description && <Box className={ clsx(classes.description) }>{ description }</Box> }
				{ aside }
			</Box>
			<Box className={ clsx(classes.body) }>{ children }</Box>
		</section>
	)
}

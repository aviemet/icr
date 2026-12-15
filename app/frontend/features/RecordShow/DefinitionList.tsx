import clsx from "clsx"

import { Box } from "@/components"

import * as classes from "./DefinitionList.css"

export interface DefinitionListProps {
	children: React.ReactNode
	className?: string
}

export function DefinitionList({ children, className }: DefinitionListProps) {
	return (
		<Box className={ clsx(classes.list, className) }>
			{ children }
		</Box>
	)
}

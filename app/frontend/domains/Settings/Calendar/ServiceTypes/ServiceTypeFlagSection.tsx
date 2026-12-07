import { type ReactNode } from "react"

import { Box, Stack, Text } from "@/components"

import * as classes from "./ServiceTypes.css"

interface ServiceTypeFlagSectionProps {
	title: string
	children: ReactNode
}

export function ServiceTypeFlagSection({ title, children }: ServiceTypeFlagSectionProps) {
	return (
		<Stack gap="xs">
			<Text size="sm" fw={ 600 }>{ title }</Text>
			<Box className={ classes.flagSection }>{ children }</Box>
		</Stack>
	)
}

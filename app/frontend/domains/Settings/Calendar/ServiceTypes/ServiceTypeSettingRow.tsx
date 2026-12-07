import { type ReactNode } from "react"

import { Group, Stack, Text } from "@/components"

import * as classes from "./ServiceTypes.css"

interface ServiceTypeSettingRowProps {
	label: string
	description: string
	htmlFor?: string
	children: ReactNode
}

export function ServiceTypeSettingRow({ label, description, htmlFor, children }: ServiceTypeSettingRowProps) {
	return (
		<Group className={ classes.flagRow } justify="space-between" wrap="nowrap" align="center" gap="md" py="sm">
			<Stack gap={ 2 } flex={ 1 } miw={ 0 }>
				<Text component="label" htmlFor={ htmlFor } size="sm" fw={ 500 }>{ label }</Text>
				<Text size="xs" c="dimmed">{ description }</Text>
			</Stack>
			<Group gap="sm" wrap="nowrap">{ children }</Group>
		</Group>
	)
}

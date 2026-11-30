import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Group } from "@/components"

import * as classes from "./ShowEditToggle.css"

export type ShowEditMode = "show" | "edit"

export interface ShowEditToggleRenderArgs {
	editing: boolean
	controls: React.ReactNode
}

export interface ShowEditToggleProps {
	title?: string
	canUpdate: boolean
	editLabel?: string
	cancelLabel?: string
	defaultMode?: ShowEditMode
	children: (args: ShowEditToggleRenderArgs) => React.ReactNode
}

export function ShowEditToggle({
	title,
	canUpdate,
	editLabel,
	cancelLabel,
	defaultMode = "show",
	children,
}: ShowEditToggleProps) {
	const { t } = useTranslation()
	const resolvedEditLabel = editLabel ?? t("views.common.actions.edit")
	const resolvedCancelLabel = cancelLabel ?? t("views.common.actions.cancel")
	const [mode, setMode] = useState<ShowEditMode>(defaultMode)
	const editing = mode === "edit" && canUpdate

	const controls = canUpdate
		? (
			<Group gap="xs">
				{ editing
					? (
						<Button size="xs" variant="default" onClick={ () => setMode("show") }>
							{ resolvedCancelLabel }
						</Button>
					)
					: (
						<Button size="xs" variant="light" onClick={ () => setMode("edit") }>
							{ resolvedEditLabel }
						</Button>
					) }
			</Group>
		)
		: null

	return (
		<Box>
			{ title && (
				<Box className={ classes.header }>
					<Box className={ classes.title }>{ title }</Box>
					{ controls }
				</Box>
			) }
			{ children({
				editing,
				controls: title ? null : controls,
			}) }
		</Box>
	)
}

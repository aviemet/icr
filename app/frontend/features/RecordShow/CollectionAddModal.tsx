import React from "react"

import { ActionIcon, Button, Modal } from "@/components"
import { NewIcon } from "@/components/Icons"

export interface CollectionAddModalProps {
	canUpdate: boolean
	label: string
	title?: string
	appearance?: "button" | "icon"
	children: React.ReactNode
}

export function CollectionAddModal({
	canUpdate,
	label,
	title,
	appearance = "button",
	children,
}: CollectionAddModalProps) {
	if(!canUpdate) return null

	const trigger = appearance === "icon"
		? (
			<ActionIcon size="sm" variant="light" aria-label={ label }>
				<NewIcon size={ 16 } />
			</ActionIcon>
		)
		: (
			<Button size="xs" variant="light">
				{ label }
			</Button>
		)

	return (
		<Modal
			title={ title ?? label }
			trigger={ trigger }
		>
			{ children }
		</Modal>
	)
}

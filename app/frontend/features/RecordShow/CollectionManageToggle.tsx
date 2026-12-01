import { UnstyledButton } from "@mantine/core"

import { Button, Group } from "@/components"

import * as classes from "./CollectionManageToggle.css"

export interface CollectionManageToggleProps {
	canManage: boolean
	managing: boolean
	onManagingChange: (managing: boolean) => void
	manageLabel: string
	doneLabel: string
	children?: React.ReactNode
}

export function CollectionManageToggle({
	canManage,
	managing,
	onManagingChange,
	manageLabel,
	doneLabel,
	children,
}: CollectionManageToggleProps) {
	return (
		<Group gap="xs" align="center">
			{ canManage && (
				managing
					? (
						<Button
							size="xs"
							variant="light"
							onClick={ () => onManagingChange(false) }
						>
							{ doneLabel }
						</Button>
					)
					: (
						<UnstyledButton
							type="button"
							className={ classes.manageLink }
							onClick={ () => onManagingChange(true) }
						>
							{ manageLabel }
						</UnstyledButton>
					)
			) }
			{ children }
		</Group>
	)
}

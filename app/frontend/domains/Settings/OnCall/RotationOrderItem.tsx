import { type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Group, Paper, Text } from "@/components"
import { TrashIcon } from "@/components/Icons"
import { vars } from "@/lib"

interface RotationOrderItemProps {
	employeeId: string
	name: string
	color: string | undefined
	position: number
	isDragging: boolean
	handle: ReactNode
	onRemove: () => void
}

export function RotationOrderItem({ employeeId, name, color, position, isDragging, handle, onRemove }: RotationOrderItemProps) {
	const { t } = useTranslation()

	return (
		<Paper
			withBorder
			radius="sm"
			px="sm"
			py="xs"
			shadow={ isDragging ? "md" : undefined }
			bd={ `2px solid ${color ?? vars.colors.gray[6]}` }
			bg={ `light-dark(${vars.colors.gray[0]}, ${vars.colors.dark[7]})` }
		>
			<Group justify="space-between" wrap="nowrap">
				<Group gap="sm" wrap="nowrap">
					{ handle }
					<Text size="sm">{ `${position + 1}. ${name}` }</Text>
				</Group>
				<ActionIcon
					type="button"
					variant="subtle"
					color="red"
					aria-label={ t("views.on_call.settings.rotation.remove") }
					onClick={ onRemove }
				>
					<TrashIcon />
				</ActionIcon>
				<input type="hidden" name="on_call.employee_ids[]" value={ employeeId } />
			</Group>
		</Paper>
	)
}

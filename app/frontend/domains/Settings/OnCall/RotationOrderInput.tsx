import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import { useListState } from "@mantine/hooks"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { DragHandleIcon } from "@/components/Icons"
import { Select } from "@/components/Inputs"

import { RotationOrderItem } from "./RotationOrderItem"
import { type OnCallSettingsPanel } from "./settingsPanel"

interface RotationOrderInputProps {
	members: OnCallSettingsPanel["members"]
	eligibleEmployees: OnCallSettingsPanel["eligible_employees"]
}

interface RotationEmployee {
	name: string
	color: string | undefined
}

export function RotationOrderInput({ members, eligibleEmployees }: RotationOrderInputProps) {
	const { t } = useTranslation()
	const [orderedEmployeeIds, handlers] = useListState<string>(members.map(member => member.employee_id))
	const [pendingEmployeeId, setPendingEmployeeId] = useState<string | null>(null)

	const employeesById = new Map<string, RotationEmployee>([
		...members.map((member): [string, RotationEmployee] => [
			member.employee_id,
			{ name: member.employee_name, color: member.employee_color },
		]),
		...eligibleEmployees.map((employee): [string, RotationEmployee] => [
			employee.id,
			{ name: employee.name, color: employee.color },
		]),
	])

	const addableEmployees = eligibleEmployees.filter(employee => !orderedEmployeeIds.includes(employee.id))

	const addEmployee = (employeeId: string | null) => {
		if(!employeeId) return
		handlers.append(employeeId)
		setPendingEmployeeId(null)
	}

	return (
		<Stack gap="sm">
			{ orderedEmployeeIds.length === 0 && (
				<Text size="sm" c="dimmed">{ t("views.on_call.settings.rotation.empty") }</Text>
			) }
			<DragDropContext
				onDragEnd={ ({ destination, source }) => {
					if(!destination) return
					handlers.reorder({ from: source.index, to: destination.index })
				} }
			>
				<Droppable droppableId="on-call-rotation" direction="vertical">
					{ droppableProvided => (
						<div { ...droppableProvided.droppableProps } ref={ droppableProvided.innerRef }>
							<Stack gap="xs">
								{ orderedEmployeeIds.map((employeeId, position) => (
									<Draggable key={ employeeId } draggableId={ employeeId } index={ position }>
										{ (provided, snapshot) => (
											<div ref={ provided.innerRef } { ...provided.draggableProps }>
												<RotationOrderItem
													employeeId={ employeeId }
													name={ employeesById.get(employeeId)?.name ?? "" }
													color={ employeesById.get(employeeId)?.color }
													position={ position }
													isDragging={ snapshot.isDragging }
													handle={ (
														<div { ...provided.dragHandleProps } aria-label={ t("views.on_call.settings.rotation.drag") }>
															<DragHandleIcon size={ 20 } />
														</div>
													) }
													onRemove={ () => handlers.filter(id => id !== employeeId) }
												/>
											</div>
										) }
									</Draggable>
								)) }
							</Stack>
							{ droppableProvided.placeholder }
						</div>
					) }
				</Droppable>
			</DragDropContext>
			<Select
				label={ t("views.on_call.settings.rotation.add_employee") }
				options={ addableEmployees.map(employee => ({ value: employee.id, label: employee.name })) }
				value={ pendingEmployeeId }
				onChange={ (nextValue) => {
					setPendingEmployeeId(nextValue)
					addEmployee(nextValue)
				} }
				searchable
				clearable
			/>
		</Stack>
	)
}

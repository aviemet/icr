import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { useFormField, useIsFormBound } from "@/components/Form"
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

function toStringArray(value: unknown, fallback: string[]): string[] {
	if(!Array.isArray(value)) return fallback
	return value.filter((entry): entry is string => typeof entry === "string")
}

export function RotationOrderInput({ members, eligibleEmployees }: RotationOrderInputProps) {
	const { t } = useTranslation()
	const initialIds = members.map(member => member.employee_id)
	const isFormBound = useIsFormBound("on_call.employee_ids")
	const [fieldValue, setFieldValue] = useFormField("on_call.employee_ids", isFormBound ? initialIds : undefined)
	const [localIds, setLocalIds] = useState<string[]>(initialIds)
	const [pendingEmployeeId, setPendingEmployeeId] = useState<string | null>(null)

	const orderedEmployeeIds = isFormBound ? toStringArray(fieldValue, initialIds) : localIds

	const setOrderedEmployeeIds = (nextIds: string[]) => {
		if(isFormBound) {
			setFieldValue(nextIds)
		} else {
			setLocalIds(nextIds)
		}
	}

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
		setOrderedEmployeeIds([...orderedEmployeeIds, employeeId])
		setPendingEmployeeId(null)
	}

	const reorderEmployees = (fromIndex: number, toIndex: number) => {
		const nextIds = [...orderedEmployeeIds]
		const [moved] = nextIds.splice(fromIndex, 1)
		if(moved === undefined) return
		nextIds.splice(toIndex, 0, moved)
		setOrderedEmployeeIds(nextIds)
	}

	return (
		<Stack gap="sm">
			{ orderedEmployeeIds.length === 0 && (
				<Text size="sm" c="dimmed">{ t("views.on_call.settings.rotation.empty") }</Text>
			) }
			<DragDropContext
				onDragEnd={ ({ destination, source }) => {
					if(!destination) return
					reorderEmployees(source.index, destination.index)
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
													name={ employeesById.get(employeeId)?.name ?? "" }
													color={ employeesById.get(employeeId)?.color }
													position={ position }
													isDragging={ snapshot.isDragging }
													handle={ (
														<div { ...provided.dragHandleProps } aria-label={ t("views.on_call.settings.rotation.drag") }>
															<DragHandleIcon size={ 20 } />
														</div>
													) }
													onRemove={ () => setOrderedEmployeeIds(orderedEmployeeIds.filter(id => id !== employeeId)) }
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

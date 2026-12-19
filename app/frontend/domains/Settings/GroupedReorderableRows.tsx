import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import clsx from "clsx"
import { useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { DragHandleIcon } from "@/components/Icons"

import * as classes from "./ReorderableRows.css"

export interface ReorderableRowGroup<T extends { id: string }> {
	id: string
	label: string
	records: T[]
}

interface GroupedReorderableRowsProps<T extends { id: string }> {
	groups: ReorderableRowGroup<T>[]
	gridTemplateColumns: string
	header: ReactNode
	emptyState?: ReactNode
	onReorderGroup: (groupId: string, records: T[]) => void
	renderRow: (record: T, handle: ReactNode) => ReactNode
}

export function GroupedReorderableRows<T extends { id: string }>({
	groups,
	gridTemplateColumns,
	header,
	emptyState,
	onReorderGroup,
	renderRow,
}: GroupedReorderableRowsProps<T>) {
	const { t } = useTranslation()
	const [orderedGroups, setOrderedGroups] = useState<{
		source: ReorderableRowGroup<T>[]
		groups: ReorderableRowGroup<T>[]
	} | null>(null)

	const localGroups = orderedGroups && orderedGroups.source === groups ? orderedGroups.groups : groups

	const handleDragEnd = (
		sourceDroppableId: string,
		sourceIndex: number,
		destinationDroppableId: string | undefined,
		destinationIndex: number | undefined,
	) => {
		if(
			destinationDroppableId === undefined
			|| destinationIndex === undefined
			|| destinationDroppableId !== sourceDroppableId
			|| destinationIndex === sourceIndex
		) return

		const targetGroup = localGroups.find(group => group.id === sourceDroppableId)
		if(!targetGroup) return

		const reorderedRecords = [...targetGroup.records]
		const [movedRecord] = reorderedRecords.splice(sourceIndex, 1)
		if(movedRecord === undefined) return

		reorderedRecords.splice(destinationIndex, 0, movedRecord)

		const nextGroups = localGroups.map(group =>
			group.id === sourceDroppableId
				? { ...group, records: reorderedRecords }
				: group,
		)

		setOrderedGroups({ source: groups, groups: nextGroups })
		onReorderGroup(sourceDroppableId, reorderedRecords)
	}

	if(localGroups.length === 0) {
		return (
			<div className={ classes.scrollArea }>
				{ emptyState }
			</div>
		)
	}

	return (
		<div className={ classes.scrollArea }>
			<DragDropContext
				onDragEnd={ ({ destination, source }) =>
					handleDragEnd(source.droppableId, source.index, destination?.droppableId, destination?.index) }
			>
				<div
					role="row"
					className={ classes.headerRow }
					style={ { gridTemplateColumns } }
				>
					{ header }
				</div>
				{ localGroups.map(group => (
					<div key={ group.id }>
						<div className={ classes.groupHeaderRow }>
							{ group.label }
						</div>
						<Droppable droppableId={ group.id } type={ group.id } direction="vertical">
							{ (droppableProvided) => (
								<div { ...droppableProvided.droppableProps } ref={ droppableProvided.innerRef }>
									{ group.records.map((record, index) => (
										<Draggable key={ record.id } draggableId={ record.id } index={ index }>
											{ (draggableProvided, snapshot) => (
												<div
													{ ...draggableProvided.draggableProps }
													ref={ draggableProvided.innerRef }
													role="row"
													className={ clsx(classes.row, snapshot.isDragging && classes.draggingRow) }
													style={ { ...draggableProvided.draggableProps.style, gridTemplateColumns } }
												>
													{ renderRow(record, (
														<div
															{ ...draggableProvided.dragHandleProps }
															className={ classes.handle }
															aria-label={ t("views.settings.reorder_drag") }
														>
															<DragHandleIcon size={ 20 } />
														</div>
													)) }
												</div>
											) }
										</Draggable>
									)) }
									{ droppableProvided.placeholder }
								</div>
							) }
						</Droppable>
					</div>
				)) }
			</DragDropContext>
		</div>
	)
}

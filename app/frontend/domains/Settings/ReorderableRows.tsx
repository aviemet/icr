import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import clsx from "clsx"
import { useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { DragHandleIcon } from "@/components/Icons"

import * as classes from "./ReorderableRows.css"

interface ReorderableRowsProps<T extends { id: string }> {
	records: T[]
	droppableId: string
	gridTemplateColumns: string
	header: ReactNode
	emptyState?: ReactNode
	onReorder: (records: T[]) => void
	renderRow: (record: T, handle: ReactNode) => ReactNode
}

export function ReorderableRows<T extends { id: string }>({
	records,
	droppableId,
	gridTemplateColumns,
	header,
	emptyState,
	onReorder,
	renderRow,
}: ReorderableRowsProps<T>) {
	const { t } = useTranslation()
	const [orderedRecords, setOrderedRecords] = useState<{ source: T[], records: T[] } | null>(null)

	const localRecords = orderedRecords && orderedRecords.source === records ? orderedRecords.records : records

	const handleDragEnd = (sourceIndex: number, destinationIndex: number | undefined) => {
		if(destinationIndex === undefined || destinationIndex === sourceIndex) return

		const reorderedRecords = [...localRecords]
		const [movedRecord] = reorderedRecords.splice(sourceIndex, 1)
		if(movedRecord === undefined) return

		reorderedRecords.splice(destinationIndex, 0, movedRecord)
		setOrderedRecords({ source: records, records: reorderedRecords })
		onReorder(reorderedRecords)
	}

	if(localRecords.length === 0) {
		return (
			<div className={ classes.scrollArea }>
				{ emptyState }
			</div>
		)
	}

	return (
		<div className={ classes.scrollArea }>
			<DragDropContext onDragEnd={ ({ destination, source }) => handleDragEnd(source.index, destination?.index) }>
				<Droppable droppableId={ droppableId } direction="vertical">
					{ (droppableProvided) => (
						<div { ...droppableProvided.droppableProps } ref={ droppableProvided.innerRef }>
							<div
								role="row"
								className={ classes.headerRow }
								style={ { gridTemplateColumns } }
							>
								{ header }
							</div>
							{ localRecords.map((record, index) => (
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
			</DragDropContext>
		</div>
	)
}

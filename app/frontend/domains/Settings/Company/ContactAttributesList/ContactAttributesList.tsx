import { useCallback, useRef, useState, type ComponentType } from "react"

import { Box, Button, Modal } from "@/components"
import { useFormFieldContext } from "@/components/Form"
import { MinusCircleIcon } from "@/components/Icons"
import { CollectionPanel } from "@/features"

import { type DraftFieldsProps } from "./AddEntryDraftForm"
import { AddEntryModalBody } from "./AddEntryModalBody"
import * as classes from "./ContactAttributesList.css"

interface ContactAttributeItem {
	id?: string
}

export interface ContactAttributesListProps {
	basePath: string
	title: string
	addLabel: string
	emptyLabel: string
	initialItems: ContactAttributeItem[]
	emptyData: Record<string, unknown>
	children: (index: number, namePrefix: string) => React.ReactNode
	draftFields: ComponentType<DraftFieldsProps>
}

function persistedItemId(entry: unknown): string | undefined {
	if(typeof entry !== "object" || entry === null || !("id" in entry)) return undefined
	return typeof entry.id === "string" && entry.id !== "" ? entry.id : undefined
}

function isDestroyedItem(entry: unknown): boolean {
	return typeof entry === "object" && entry !== null && "_destroy" in entry && entry._destroy === true
}

export function ContactAttributesList({
	basePath,
	title,
	addLabel,
	emptyLabel,
	initialItems,
	emptyData,
	children,
	draftFields,
}: ContactAttributesListProps) {
	const { getValue, setValue } = useFormFieldContext()
	const nextEntryKey = useRef(initialItems.length)
	const [entryKeys, setEntryKeys] = useState(() => initialItems.map((item, index) => item.id ?? `draft-${index}`))

	const rawValue = getValue(basePath)
	const currentItems = Array.isArray(rawValue) ? rawValue : initialItems

	const handleAdd = useCallback((item: Record<string, unknown>) => {
		const latestValue = getValue(basePath)
		const latestItems = Array.isArray(latestValue) ? latestValue : []
		setEntryKeys((currentKeys) => [...currentKeys, `draft-${nextEntryKey.current++}`])
		setValue(basePath, [...latestItems, item])
	}, [basePath, getValue, setValue])

	const handleRemove = useCallback((removeArrayIndex: number) => {
		const latestValue = getValue(basePath)
		const latestItems = Array.isArray(latestValue) ? latestValue : []
		const existingId = persistedItemId(latestItems[removeArrayIndex])
		if(existingId !== undefined) {
			const nextArray = latestItems.map((entry, index) => (
				index === removeArrayIndex ? { id: existingId, _destroy: true } : entry
			))
			setValue(basePath, nextArray)
			return
		}

		const nextArray = latestItems.filter((_entry, index) => index !== removeArrayIndex)
		setEntryKeys((currentKeys) => currentKeys.filter((_key, index) => index !== removeArrayIndex))
		setValue(basePath, nextArray)
	}, [basePath, getValue, setValue])

	const visibleEntries = currentItems
		.map((entry, arrayIndex) => ({ entry, arrayIndex }))
		.filter(({ entry }) => !isDestroyedItem(entry))

	return (
		<CollectionPanel
			title={ title }
			count={ visibleEntries.length }
			emptyLabel={ emptyLabel }
			actions={ (
				<Modal
					title={ addLabel }
					trigger={ (
						<Button size="xs" variant="light">
							{ addLabel }
						</Button>
					) }
				>
					<AddEntryModalBody
						emptyData={ emptyData }
						draftFields={ draftFields }
						onAdd={ handleAdd }
					/>
				</Modal>
			) }
		>
			{ visibleEntries.map(({ arrayIndex }, visibleIndex) => {
				const namePrefix = `${basePath}.${arrayIndex}`

				return (
					<Box key={ entryKeys[arrayIndex] ?? `${namePrefix}-${arrayIndex}` } className={ classes.entry }>
						<Box className={ classes.entryBody }>
							{ children(visibleIndex, namePrefix) }
						</Box>
						<Button
							variant="subtle"
							color="red"
							size="xs"
							aria-label={ `Remove ${title} item ${visibleIndex + 1}` }
							onClick={ () => handleRemove(arrayIndex) }
						>
							<MinusCircleIcon size={ 16 } />
						</Button>
					</Box>
				)
			}) }
		</CollectionPanel>
	)
}

import { set } from "es-toolkit/compat"
import { useCallback, useRef, useState, type ComponentType } from "react"

import { Box, Button, Modal } from "@/components"
import { useFormFieldContext } from "@/components/Form"
import { MinusCircleIcon } from "@/components/Icons"
import { HiddenInput } from "@/components/Inputs"
import { CollectionPanel } from "@/features"
import { flattenToPaths } from "@/lib"

import { AddEntryModalBody } from "./AddEntryModalBody"
import * as classes from "./ContactAttributesList.css"
import { type DraftFieldsProps } from "./draftFieldsTypes"
import { getArrayAtPath } from "./helpers"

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
	const { getFormData, setValue, clearPathsStartingWith } = useFormFieldContext()
	const [count, setCount] = useState(initialItems.length)
	const nextEntryKey = useRef(initialItems.length)
	const [entryKeys, setEntryKeys] = useState(() => initialItems.map((item, index) => item.id ?? `draft-${index}`))

	const syncArray = useCallback((nextArray: unknown[]) => {
		const data = getFormData()
		set(data, basePath, nextArray)
		clearPathsStartingWith(basePath)
		flattenToPaths({ [basePath]: nextArray }).forEach(([path, value]) => setValue(path, value))
		setCount(nextArray.length)
	}, [basePath, clearPathsStartingWith, getFormData, setValue])

	const handleAdd = useCallback((item: Record<string, unknown>) => {
		const current = getArrayAtPath(getFormData(), basePath)
		setEntryKeys((currentKeys) => [...currentKeys, `draft-${nextEntryKey.current++}`])
		syncArray([...current, item])
	}, [basePath, getFormData, syncArray])

	const handleRemove = useCallback((removeIndex: number) => {
		const current = getArrayAtPath(getFormData(), basePath)
		const nextArray = [...current]
		nextArray.splice(removeIndex, 1)
		setEntryKeys((currentKeys) => currentKeys.filter((_key, index) => index !== removeIndex))
		syncArray(nextArray)
	}, [basePath, getFormData, syncArray])

	return (
		<CollectionPanel
			title={ title }
			count={ count }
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
			{ Array.from({ length: count }, (_, index) => {
				const namePrefix = `${basePath}.${index}`
				const currentItems = getArrayAtPath(getFormData(), basePath) as ContactAttributeItem[]
				const existingId = currentItems[index]?.id

				return (
					<Box key={ entryKeys[index] ?? `${namePrefix}-${index}` } className={ classes.entry }>
						<Box className={ classes.entryBody }>
							{ existingId !== undefined && (
								<HiddenInput name={ `${namePrefix}.id` } defaultValue={ String(existingId) } />
							) }
							{ children(index, namePrefix) }
						</Box>
						<Button
							variant="subtle"
							color="red"
							size="xs"
							aria-label={ `Remove ${title} item ${index + 1}` }
							onClick={ () => handleRemove(index) }
						>
							<MinusCircleIcon size={ 16 } />
						</Button>
					</Box>
				)
			}) }
		</CollectionPanel>
	)
}

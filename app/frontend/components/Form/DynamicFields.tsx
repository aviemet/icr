import clsx from "clsx"
import { useCallback, useLayoutEffect, type ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Flex, Paper } from "@/components"

import * as classes from "./Form.css"
import { useFormFieldContext } from "./FormFieldContext"
import { MinusCircleIcon, PlusIcon } from "../Icons"

export interface DynamicFieldsProps {
	basePath: string
	children: (index: number, namePrefix: string, emptyData?: Record<string, unknown>) => ReactNode
	emptyData?: Record<string, unknown>
	initialCount?: number
	label?: ReactNode
}

export function DynamicFields({
	basePath,
	children,
	emptyData,
	initialCount = 0,
	label,
}: DynamicFieldsProps) {
	const { t } = useTranslation()
	const { getValue, setValue, seedDefault } = useFormFieldContext()

	const rawValue = getValue(basePath)

	useLayoutEffect(() => {
		if(rawValue !== undefined || initialCount <= 0) return
		const seededRows = Array.from({ length: initialCount }, () => ({ ...(emptyData ?? {}) }))
		seedDefault(basePath, seededRows)
	}, [basePath, emptyData, initialCount, rawValue, seedDefault])

	const items: unknown[] = Array.isArray(rawValue)
		? rawValue
		: rawValue === undefined && initialCount > 0
			? Array.from({ length: initialCount }, () => ({ ...(emptyData ?? {}) }))
			: []

	const handleAdd = useCallback(() => {
		const currentValue = getValue(basePath)
		const currentItems = Array.isArray(currentValue) ? currentValue : []
		setValue(basePath, [...currentItems, { ...(emptyData ?? {}) }])
	}, [basePath, emptyData, getValue, setValue])

	const handleRemove = useCallback(
		(removeIndex: number) => {
			const currentValue = getValue(basePath)
			const currentItems = Array.isArray(currentValue) ? currentValue : []
			const nextItems = currentItems.filter((_, index) => index !== removeIndex)
			setValue(basePath, nextItems)
		},
		[basePath, getValue, setValue],
	)

	return (
		<>
			{ label && (
				<Flex>
					<Box style={ { flex: 1 } }>{ label }</Box>
					<Button onClick={ handleAdd } size="xs" mb="xs" mr="xs" aria-label={ t("views.common.table.add_item") }>
						<PlusIcon />
					</Button>
				</Flex>
			) }
			{ items.map((_, index) => (
				<Box key={ index } className={ clsx(classes.dynamicFieldsRow, classes.dynamicInputItem) }>
					<Paper p="xs" shadow="xs" mb="xs" className={ clsx(classes.dynamicFieldsContent) }>
						{ children(index, `${basePath}.${index}`, emptyData) }
					</Paper>
					<Button
						onClick={ () => handleRemove(index) }
						aria-label={ `Remove item ${index + 1}` }
					>
						<MinusCircleIcon />
					</Button>
				</Box>
			)) }
			{ !label && (
				<Button onClick={ handleAdd } aria-label={ t("views.common.table.add_item") }>
					<PlusIcon />
				</Button>
			) }
		</>
	)
}

import { Checkbox, Stack } from "@mantine/core"

import { ColumnTextFilter } from "./ColumnTextFilter"

export interface CheckboxListFilterOption {
	value: string
	label: string
}

interface CheckboxListFilterProps {
	label: string
	selectAllLabel: string
	options: CheckboxListFilterOption[]
	searchValue: string
	onSearchChange: (value: string) => void
	selectedValues: string[]
	onSelectedValuesChange: (value: string[]) => void
}

export function CheckboxListFilter({
	label,
	selectAllLabel,
	options,
	searchValue,
	onSearchChange,
	selectedValues,
	onSelectedValuesChange,
}: CheckboxListFilterProps) {
	const searchQuery = searchValue.trim().toLowerCase()
	const visibleOptions = searchQuery === ""
		? options
		: options.filter(option => option.label.toLowerCase().includes(searchQuery))

	const allVisibleSelected = visibleOptions.length > 0 &&
		visibleOptions.every(option => selectedValues.includes(option.value))
	const someVisibleSelected = visibleOptions.some(option => selectedValues.includes(option.value)) &&
		!allVisibleSelected

	const toggleAllVisible = () => {
		if(allVisibleSelected) {
			const visibleValues = new Set(visibleOptions.map(option => option.value))
			onSelectedValuesChange(selectedValues.filter(value => !visibleValues.has(value)))
			return
		}

		const nextSelected = new Set(selectedValues)
		for(const option of visibleOptions) {
			nextSelected.add(option.value)
		}
		onSelectedValuesChange([...nextSelected])
	}

	const toggleOption = (value: string, checked: boolean) => {
		if(checked) {
			onSelectedValuesChange([...selectedValues, value])
			return
		}

		onSelectedValuesChange(selectedValues.filter(selected => selected !== value))
	}

	return (
		<Stack gap="xs" maw={ 260 }>
			<ColumnTextFilter
				label={ label }
				value={ searchValue }
				onChange={ onSearchChange }
			/>
			<Checkbox
				label={ selectAllLabel }
				checked={ allVisibleSelected }
				indeterminate={ someVisibleSelected }
				onChange={ toggleAllVisible }
				disabled={ visibleOptions.length === 0 }
			/>
			{ visibleOptions.map(option => (
				<Checkbox
					key={ option.value }
					label={ option.label }
					checked={ selectedValues.includes(option.value) }
					onChange={ event => toggleOption(option.value, event.currentTarget.checked) }
				/>
			)) }
		</Stack>
	)
}

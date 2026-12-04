import { useState } from "react"

import { DateInput, type DateInputValue } from "@/components/Inputs"
import { type ReportDateRange } from "@/types/ReportFilterConfig"

import { dateRangeFromInput } from "./reportFilters"

interface ReportDateRangeFieldProps {
	name: string
	label: string
	required: boolean
	value: ReportDateRange | null
	error?: string
	onChange: (value: ReportDateRange | null) => void
}

export function ReportDateRangeField({ name, label, required, value, error, onChange }: ReportDateRangeFieldProps) {
	const [inputValue, setInputValue] = useState<DateInputValue>(() => (value ? [value.start, value.end] : undefined))

	const handleChange = (nextValue: DateInputValue) => {
		setInputValue(nextValue)
		onChange(dateRangeFromInput(nextValue))
	}

	return (
		<DateInput
			name={ name }
			type="range"
			label={ label }
			required={ required }
			value={ inputValue }
			error={ error }
			onChange={ handleChange }
		/>
	)
}

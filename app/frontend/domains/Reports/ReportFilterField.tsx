import { NumberInput, Select, Switch } from "@/components/Inputs"
import { ClientsDropdown, EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { type ReportFilterConfig } from "@/types/ReportFilterConfig"

import { ReportDateRangeField } from "./ReportDateRangeField"
import { isReportDateRange, type ReportFilterValue } from "./reportFilters"

interface ReportFilterFieldProps {
	name: string
	config: ReportFilterConfig
	value: ReportFilterValue
	error?: string
	onChange: (name: string, value: ReportFilterValue) => void
}

export function ReportFilterField({ name, config, value, error, onChange }: ReportFilterFieldProps) {
	const inputName = `report_request.${name}`
	const textValue = typeof value === "string" ? value : null

	const handleSelectChange = (nextValue: string | null) => {
		onChange(name, nextValue)
	}

	switch(config.type) {
		case "integer":
			return (
				<NumberInput
					name={ inputName }
					label={ config.label }
					required={ config.required }
					min={ config.min }
					value={ typeof value === "number" ? value : "" }
					error={ error }
					onChange={ nextValue => onChange(name, typeof nextValue === "number" ? nextValue : null) }
				/>
			)
		case "boolean":
			return (
				<Switch
					name={ inputName }
					label={ config.label }
					checked={ value === true }
					error={ error }
					onChange={ event => onChange(name, event.currentTarget.checked) }
				/>
			)
		case "date_range":
			return (
				<ReportDateRangeField
					name={ inputName }
					label={ config.label }
					required={ config.required }
					value={ isReportDateRange(value) ? value : null }
					error={ error }
					onChange={ nextValue => onChange(name, nextValue) }
				/>
			)
		case "pay_period":
		case "select":
			return (
				<Select
					name={ inputName }
					label={ config.label }
					required={ config.required }
					clearable={ !config.required }
					options={ config.options }
					value={ textValue }
					error={ error }
					onChange={ handleSelectChange }
				/>
			)
		case "client":
			return (
				<ClientsDropdown
					name={ inputName }
					label={ config.label }
					required={ config.required }
					value={ textValue }
					error={ error }
					onChange={ handleSelectChange }
				/>
			)
		case "employee":
			return (
				<EmployeesDropdown
					name={ inputName }
					label={ config.label }
					required={ config.required }
					value={ textValue }
					error={ error }
					onChange={ handleSelectChange }
				/>
			)
	}
}

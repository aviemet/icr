import { type DateValue, type DatesRangeValue } from "@mantine/dates"

export { AutocompleteInput, type AutocompleteProps } from "./AutocompleteInput"
export { Checkbox, type CheckboxProps } from "./Checkbox"
export { CheckboxGroup, type CheckboxGroupOption, type CheckboxGroupProps } from "./CheckboxGroup"
export { ColorPickerInput, type ColorPickerDropdownApi, type ColorPickerInputProps } from "./ColorPickerInput"
export { FullColorInput, type FullColorInputProps } from "./FullColorInput"
export { CurrencyInput, type CurrencyInputProps } from "./CurrencyInput"
export { DateInput, type DateInputProps } from "./DateInput"
export { DateTimeInput, type DateTimeProps } from "./DateTimeInput"
export { Field, type FieldProps } from "./Field"
export { FileInput, type FileInputProps } from "./FileInput"
export { HiddenInput } from "./HiddenInput"
export { Label } from "./Label"
export { MultiSelect, type MultiSelectInputProps } from "./MultiSelect"
export { NumberInput, type NumberInputProps } from "./NumberInput"
export { PasswordInput, type PasswordInputProps } from "./PasswordInput"
export { LanguageInput, type LanguageInputProps } from "./LanguageInput"
export {
	RegionalCenterSelect,
	type RegionalCenterSelectOption,
	type RegionalCenterSelectProps,
} from "./RegionalCenterSelect"
export { RadioGroup, type RadioGroupProps, type RadioGroupOption } from "./RadioGroup"
export { SegmentedControl, type SegmentedControlProps } from "./SegmentedControl"
export { RichText, type RichTextInputProps } from "./RichText"
export { Select, type SelectInputProps } from "./Select"
export { Switch, type SwitchProps } from "./Switch"
export { Textarea, type TextareaProps } from "./Textarea"
export { TagsInput, type TagsInputProps } from "./TagsInput"
export { TextInput, type TextInputProps } from "./TextInput"
export { TimeInput, type TimeInputProps } from "./TimeInput"
export { SplitDateTimeInput } from "./SplitDateTimeInput"

export interface BaseInputProps {
	wrapper?: boolean
	disableAutofill?: boolean
	name?: string
	required?: boolean
}

export type DateInputValue = DateValue | DatesRangeValue | string[] | undefined

const disableAutofillProps = {
	autoComplete: "off",
	"data-1p-ignore": true,
	"data-bwignore": true,
	"data-lpignore": true,
	"data-form-type": "other",
}

type withInjectedPropsFunc = (
	props: Record<string, unknown>,
	options: {
		disableAutofill?: boolean
	}
) => Record<string, unknown>

export const withInjectedProps: withInjectedPropsFunc = (props, { disableAutofill }) => {
	const usedProps = props ?? {}

	if(disableAutofill) {
		Object.assign(usedProps, disableAutofillProps)
	}

	return usedProps
}

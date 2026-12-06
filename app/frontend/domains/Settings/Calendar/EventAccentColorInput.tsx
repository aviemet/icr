import { useFormField } from "@/components/Form"
import { ColorPickerInput } from "@/components/Inputs"

interface EventAccentColorInputProps {
	name: "settings.open_shift_border_color" | "settings.non_shift_event_border_color"
	label: string
}

export function EventAccentColorInput({ name, label }: EventAccentColorInputProps) {
	const [color, setColor] = useFormField(name)

	return (
		<ColorPickerInput
			name={ name }
			label={ label }
			format="hex"
			value={ typeof color === "string" ? color : undefined }
			onChange={ (value: string) => setColor(value) }
		/>
	)
}

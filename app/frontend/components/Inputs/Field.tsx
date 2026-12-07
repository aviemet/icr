import { Box, type BoxProps } from "@mantine/core"
import clsx from "clsx"

export type InputType = "button" | "checkbox" | "color" | "currency" | "date" | "datetime-local" | "email" | "file" | "hidden" | "image" | "month" | "number" | "password" | "radio" | "range" | "reset" | "search" | "select" | "submit" | "tel" | "text" | "textarea" | "time" | "url"

export interface FieldProps extends BoxProps {
	children: React.ReactNode
	type?: InputType
	required?: boolean
	errors?: boolean
	inline?: boolean
}

export function Field({
	children,
	type,
	required = false,
	errors = false,
	className,
	inline = false,
	...props
}: FieldProps) {
	return (
		<Box
			className={ clsx(
				"field",
				{ [String(type)]: type },
				{ "required": required },
				{ "field_with_errors": errors },
				className,
			) }
			{ ...props }
		>
			{ children }
		</Box>
	)
}

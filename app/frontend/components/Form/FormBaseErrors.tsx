import { Alert } from "@mantine/core"

import { useSlotProps } from "./formFieldUtils"

function messageFrom(value: unknown) {
	if(typeof value === "string" && value.trim() !== "") return value
	if(Array.isArray(value) && typeof value[0] === "string" && value[0].trim() !== "") return value[0]
	return undefined
}

function baseErrorEntries(errors: Record<string, unknown> | undefined) {
	if(!errors) return []

	const entries: { key: string, message: string }[] = []
	for(const [key, value] of Object.entries(errors)) {
		if(key !== "base" && !key.endsWith(".base")) continue
		const message = messageFrom(value)
		if(message) entries.push({ key, message })
	}
	return entries
}

export function FormBaseErrors() {
	const slotProps = useSlotProps()
	const entries = baseErrorEntries(slotProps?.errors)
	if(entries.length === 0) return null

	return (
		<Alert color="red">
			{ entries.map((entry) => (
				<div key={ entry.key }>{ entry.message }</div>
			)) }
		</Alert>
	)
}

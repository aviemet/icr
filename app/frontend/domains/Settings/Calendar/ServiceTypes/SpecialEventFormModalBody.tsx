import { useModalContext } from "@/components/Modal"

import { type SpecialEventDefinition } from "./specialEventDefinitions"
import { SpecialEventForm } from "./SpecialEventForm"

interface SpecialEventFormModalBodyProps {
	definition: SpecialEventDefinition
	title: string
	settings: Schema.Setting
}

export function SpecialEventFormModalBody({ definition, title, settings }: SpecialEventFormModalBodyProps) {
	const { close, opened } = useModalContext()

	if(!opened) return null

	return (
		<SpecialEventForm
			key={ definition.prefix }
			prefix={ definition.prefix }
			settings={ settings }
			title={ title }
			color={ definition.color }
			onCancel={ close }
		/>
	)
}

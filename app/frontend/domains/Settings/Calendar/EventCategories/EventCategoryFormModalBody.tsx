import { useModalContext } from "@/components/Modal"

import { EventCategoryForm } from "./EventCategoryForm"

interface EventCategoryFormModalBodyProps {
	category?: Schema.Category
}

export function EventCategoryFormModalBody({ category }: EventCategoryFormModalBodyProps) {
	const { close, opened } = useModalContext()

	if(!opened) return null

	return (
		<EventCategoryForm
			key={ category?.slug ?? "create" }
			category={ category }
			onCancel={ close }
		/>
	)
}

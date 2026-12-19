import { useModalContext } from "@/components/Modal"

import { MatchingTagForm } from "./MatchingTagForm"

interface MatchingTagFormModalBodyProps {
	matchingTag?: Schema.MatchingTagsIndex
}

export function MatchingTagFormModalBody({ matchingTag }: MatchingTagFormModalBodyProps) {
	const { close, opened } = useModalContext()

	if(!opened) return null

	return (
		<MatchingTagForm
			key={ matchingTag?.id ?? "create" }
			matchingTag={ matchingTag }
			onCancel={ close }
		/>
	)
}

import { Fragment, type ReactNode } from "react"

import { parseTitleMarkup } from "@/lib/titleMarkup"

interface FormattedTitleProps {
	text: string
}

export function FormattedTitle({ text }: FormattedTitleProps) {
	return (
		<>
			{ parseTitleMarkup(text).map((segment, segmentIndex) => {
				let content: ReactNode = segment.text
				if(segment.bold) content = <strong>{ content }</strong>
				if(segment.italic) content = <em>{ content }</em>
				if(segment.underline) content = <u>{ content }</u>
				return <Fragment key={ segmentIndex }>{ content }</Fragment>
			}) }
		</>
	)
}

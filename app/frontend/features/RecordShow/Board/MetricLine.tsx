import { LinkRow, Text } from "@/components"

import * as board from "../BoardPrimitives.css"

export interface MetricLineProps {
	label: string
	value: React.ReactNode
	href?: string
}

export function MetricLine({ label, value, href }: MetricLineProps) {
	return (
		<LinkRow href={ href } className={ board.metricLine }>
			<Text>{ label }</Text>
			<Text>{ value }</Text>
		</LinkRow>
	)
}

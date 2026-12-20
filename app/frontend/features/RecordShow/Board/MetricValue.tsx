import { LinkRow, Text } from "@/components"

import * as board from "../BoardPrimitives.css"

export interface MetricValueProps {
	children: React.ReactNode
	label?: React.ReactNode
	href?: string
}

export function MetricValue({ children, label, href }: MetricValueProps) {
	return (
		<LinkRow href={ href } className={ board.metricValueRow }>
			<div className={ board.metricValue }>
				{ children }
			</div>
			{ label !== null && label !== undefined && (
				<Text size="sm" c="dimmed" className={ board.metricValueLabel }>
					{ label }
				</Text>
			) }
		</LinkRow>
	)
}

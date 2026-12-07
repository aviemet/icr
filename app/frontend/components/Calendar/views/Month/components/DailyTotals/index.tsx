import clsx from "clsx"

import { Box, Group } from "@/components"

import * as classes from "./DailyTotals.css"

export interface DailyTotalLine {
	id: string
	label: string
	minutes: number
	color?: string
	isIncomplete?: boolean
}

export interface DailyTotalsProps {
	lines: DailyTotalLine[]
}

export function DailyTotals({ lines }: DailyTotalsProps) {
	return (
		<Box className={ classes.dailyTotals }>
			{ lines.map(line => (
				<Group
					key={ line.id }
					justify="space-between"
					wrap="nowrap"
					className={ clsx(classes.line, { [classes.incomplete]: line.isIncomplete }) }
				>
					<Group gap={ 4 } wrap="nowrap" className={ classes.label }>
						{ line.color && <Box className={ classes.dot } style={ { backgroundColor: line.color } } /> }
						<Box className={ classes.labelText }>{ line.label }</Box>
					</Group>
					<Box>{ Math.round(line.minutes / 60) }</Box>
				</Group>
			)) }
		</Box>
	)
}

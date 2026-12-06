import clsx from "clsx"

import { Box, Group } from "@/components"

import * as classes from "./DailyTotals.css"

export interface DailyTotalsProps {
	dailyMinutesTotal: number
	isIncomplete?: boolean
}

export function DailyTotals({ dailyMinutesTotal, isIncomplete = false }: DailyTotalsProps) {
	return (
		<Box className={ clsx(classes.dailyTotals, { [classes.incomplete]: isIncomplete }) }>
			<Group justify="space-between">
				<Box>Total Hours</Box>
				<Box>{ Math.round(dailyMinutesTotal / 60) }</Box>
			</Group>
		</Box>
	)
}

import clsx from "clsx"

import { useStickySentinel } from "@/lib/hooks/useStickySentinel"

import * as classes from "../../MonthView.css"

interface DaysHeadingProps {
	weekdays: string[]
	sticky: boolean
}

export function DaysHeading({ weekdays, sticky }: DaysHeadingProps) {
	const [headerRef, isStuck] = useStickySentinel<HTMLDivElement>()

	return (
		<div ref={ headerRef } className={ clsx(classes.daysHeading, {
			[classes.stickyDaysHeading]: sticky,
			stuck: sticky && !isStuck,
		}) }>
			{ weekdays.map(day => (
				<div key={ day } className={ clsx(classes.columnHeading) }>
					{ day }
				</div>
			)) }
		</div>
	)
}

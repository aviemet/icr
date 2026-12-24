import { type MouseEvent } from "react"

import { useCalendarContext } from "@/components/Calendar"

import * as classes from "./MonthView.css"

export function useBackgroundCellClick() {
	const { onClick } = useCalendarContext()

	return (e: MouseEvent<HTMLDivElement>) => {
		if(!(e.target instanceof HTMLElement)) return

		const cell = e.target.closest<HTMLDivElement>(`.${classes.dateCellBackground}`)

		if(cell && cell.dataset.date && onClick) {
			onClick({ type: "background", date: new Date(cell.dataset.date), element: cell })
		}
	}
}

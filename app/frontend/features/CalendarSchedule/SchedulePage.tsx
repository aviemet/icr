import { PropsWithChildren } from "react"

import * as classes from "./SchedulePage.css"

export function SchedulePage({ children }: PropsWithChildren) {
	return (
		<div className={ classes.page }>
			{ children }
		</div>
	)
}

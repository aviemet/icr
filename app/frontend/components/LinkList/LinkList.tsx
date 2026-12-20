import clsx from "clsx"
import { type ReactNode } from "react"

import * as classes from "./LinkList.css"

export interface LinkListProps {
	className?: string
	children: ReactNode
}

export function LinkList({ className, children }: LinkListProps) {
	return (
		<ul className={ clsx(classes.list, className) }>
			{ children }
		</ul>
	)
}

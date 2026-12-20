import clsx from "clsx"
import { type ReactNode } from "react"

import { Link } from "@/components/Link"
import * as rowClasses from "@/components/LinkRow/LinkRow.css"

import * as classes from "./LinkList.css"

export type LinkListItemLayout = "stack" | "row" | "split"

const layoutClassNames: Record<LinkListItemLayout, string> = {
	stack: classes.stack,
	row: classes.row,
	split: classes.split,
}

export interface LinkListItemProps {
	href?: string
	actions?: ReactNode
	layout?: LinkListItemLayout
	className?: string
	children: ReactNode
}

export function LinkListItem({ href, actions, layout = "stack", className, children }: LinkListItemProps) {
	const contentClassName = clsx(classes.content, layoutClassNames[layout])

	return (
		<li className={ clsx(classes.item, href && rowClasses.surface, className) }>
			{ href
				? (
					<Link
						href={ href }
						underline="never"
						c="inherit"
						className={ clsx(rowClasses.link, classes.overlay, contentClassName) }
					>
						{ children }
					</Link>
				)
				: (
					<div className={ contentClassName }>
						{ children }
					</div>
				) }
			{ actions && (
				<div className={ classes.actions } onClick={ (event) => event.stopPropagation() }>
					{ actions }
				</div>
			) }
		</li>
	)
}

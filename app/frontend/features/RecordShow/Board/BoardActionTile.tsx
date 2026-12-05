import { Link } from "@/components"

import * as board from "../BoardPrimitives.css"

export interface BoardActionTileProps {
	href: string
	title: string
	hint: string
	external?: boolean
	icon?: React.ReactNode
}

export function BoardActionTile({ href, title, hint, external = false, icon }: BoardActionTileProps) {
	const content = (
		<>
			<span className={ board.actionTitle }>
				{ icon && <span className={ board.actionIcon }>{ icon }</span> }
				{ title }
			</span>
			<span className={ board.actionHint }>{ hint }</span>
		</>
	)

	return (
		<Link
			href={ href }
			className={ board.actionTile }
			external={ external }
		>
			{ content }
		</Link>
	)
}

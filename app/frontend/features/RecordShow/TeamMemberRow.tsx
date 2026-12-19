import { Avatar, Box, Link } from "@/components"
import { initials } from "@/lib"

import { GroupLabel } from "./GroupLabel"
import * as classes from "./TeamMemberRow.css"

export interface TeamMemberRowProps {
	name: string
	role: string
	avatarColor: string
	badges?: string[]
	href?: string
}

export function TeamMemberRow({ name, role, avatarColor, badges, href }: TeamMemberRowProps) {
	const identity = (
		<>
			<Avatar radius="xl" size={ 32 } color={ avatarColor }>
				{ initials(name) ?? "?" }
			</Avatar>
			<Box className={ classes.teamMeta }>
				<GroupLabel name={ name } badges={ badges } />
				<span className={ classes.teamRole }>{ role }</span>
			</Box>
		</>
	)

	if(href) {
		return (
			<Link href={ href } underline="never" className={ classes.teamRowLink }>
				{ identity }
			</Link>
		)
	}

	return (
		<Box className={ classes.teamRow }>
			{ identity }
		</Box>
	)
}

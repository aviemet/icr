import { Avatar, Box, LinkListItem } from "@/components"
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
	return (
		<LinkListItem href={ href } layout="row">
			<Avatar radius="xl" size={ 32 } color={ avatarColor }>
				{ initials(name) ?? "?" }
			</Avatar>
			<Box className={ classes.teamMeta }>
				<GroupLabel name={ name } badges={ badges } />
				<span className={ classes.teamRole }>{ role }</span>
			</Box>
		</LinkListItem>
	)
}

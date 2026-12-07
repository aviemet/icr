import { Box } from "@/components"

import * as classes from "./TeamMemberList.css"

export function TeamMemberList({ children }: { children: React.ReactNode }) {
	return <Box className={ classes.teamList }>{ children }</Box>
}

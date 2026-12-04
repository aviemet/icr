import clsx from "clsx"

import { Box, AppShell, Group } from "@/components"
import { AlertsBell } from "@/features/Alerts"
import { useStore } from "@/lib/store"

import { AvatarMenu } from "./AvatarMenu"
import * as classes from "../AppLayout.css"
import { ToggleSidebarButton } from "../ToggleSidebarButton"

export function Topbar() {
	const { sidebarOpen, siteTitle } = useStore()

	return (
		<AppShell.Header p="xs" className={ clsx(classes.topbar, { closed: !sidebarOpen }) }>
			<Group>
				<ToggleSidebarButton />
				<AlertsBell onDark />
				<Box style={ { flex: 1 } }>
					{ siteTitle }
				</Box>

				<Group>
					<AvatarMenu />
				</Group>
			</Group>
		</AppShell.Header>
	)
}

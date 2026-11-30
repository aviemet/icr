import { AppShell, Burger, Skeleton } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { useTranslation } from "react-i18next"

import { Group, Link, Box } from "@/components"
import { CircleDotIcon } from "@/components/Icons"
import { Routes } from "@/lib"

import { type LayoutProps } from ".."

export function PublicLayout({ children }: LayoutProps) {
	const { t } = useTranslation()
	const [opened, { toggle }] = useDisclosure()

	return (
		<AppShell
			header={ { height: { base: 30, md: 50, lg: 60 } } }
			navbar={ {
				width: { base: 100, md: 200, lg: 300 },
				breakpoint: "sm",
				collapsed: { mobile: !opened },
			} }
			padding="md"
		>
			<AppShell.Header>
				<Group h="100%" px="md">
					<Burger opened={ opened } onClick={ toggle } hiddenFrom="sm" size="sm" />
					<Box style={ { flex: 1 } }>
						<CircleDotIcon size={ 30 } />
					</Box>
					<Box>
						<Link href={ Routes.newUserSession() }>{ t("views.common.layout.sign_in") }</Link>
					</Box>
				</Group>
			</AppShell.Header>
			<AppShell.Navbar p="md">
				Navigation
				{ Array(15)
					.fill(0)
					.map((_, index) => (
						<Skeleton key={ index } h={ 28 } mt="sm" animate={ false } />
					)) }
			</AppShell.Navbar>
			<AppShell.Main>
				{ children }
			</AppShell.Main>
		</AppShell>
	)
}

import { FloatingIndicator } from "@mantine/core"
import clsx from "clsx"
import { useState } from "react"

import { Box } from "@/components"
import { SectionShellContext } from "@/components/Page/SectionShellContext"
import { pageChrome } from "@/components/PageChrome"
import { useLocation } from "@/lib/hooks"

import { AppLayout } from "../AppLayout"
import { SectionNavLink } from "./SectionNavLink"
import * as classes from "./TabbedSectionLayout.css"

export interface SectionNavChild {
	label: string
	href: string
}

export interface SectionNavLinkItem {
	label: string
	href: string
	icon?: React.ReactNode
	matchPrefixes?: string[]
	children?: SectionNavChild[]
}

export interface TabbedSectionLayoutProps {
	links: SectionNavLinkItem[]
	trailingLink?: SectionNavLinkItem
	children: React.ReactNode
}

function matchesPrefix(prefix: string, path: string) {
	return path === prefix || path.startsWith(`${prefix}/`)
}

function isParentActive(link: SectionNavLinkItem, path: string) {
	if(link.matchPrefixes?.length) {
		return link.matchPrefixes.some(prefix => matchesPrefix(prefix, path))
	}
	return matchesPrefix(link.href, path)
}

function activeChildIndex(subLinks: SectionNavChild[], path: string) {
	const exactIndex = subLinks.findIndex(link => link.href === path)
	if(exactIndex >= 0) return exactIndex

	let bestIndex = -1
	let bestLength = -1
	subLinks.forEach((link, index) => {
		if(path.startsWith(`${link.href}/`) && link.href.length > bestLength) {
			bestIndex = index
			bestLength = link.href.length
		}
	})
	return Math.max(0, bestIndex)
}

export function TabbedSectionLayout({ links, trailingLink, children }: TabbedSectionLayoutProps) {
	const { pathname } = useLocation()
	const [rootRef, setRootRef] = useState<HTMLElement | null>(null)
	const [controlsRefs, setControlsRefs] = useState<Record<string, HTMLAnchorElement | null>>({})
	const [trailingControlRef, setTrailingControlRef] = useState<HTMLAnchorElement | null>(null)

	const active = links.findIndex(link => isParentActive(link, pathname))
	const trailingActive = trailingLink ? isParentActive(trailingLink, pathname) : false
	const activeLink = trailingActive ? trailingLink : links[active]
	const subLinks = activeLink?.children
	const activeSubIndex = subLinks ? activeChildIndex(subLinks, pathname) : -1
	const indicatorTarget = trailingActive ? trailingControlRef : controlsRefs[active]

	const setControlRef = (index: number) => (node: HTMLAnchorElement | null) => {
		controlsRefs[index] = node
		setControlsRefs(controlsRefs)
	}

	return (
		<AppLayout>
			<Box className={ classes.viewport }>
				<Box className={ clsx(pageChrome.pageShellIndex, classes.shell) }>
					<nav className={ clsx(pageChrome.panelSurface, classes.chrome) }>
						<Box className="parentRow" ref={ setRootRef }>
							{ links.length > 0 && (
								<Box className="primaryLinks">
									{ links.map((link, index) => (
										<SectionNavLink
											ref={ setControlRef(index) }
											key={ link.label }
											href={ link.href }
											icon={ link.icon }
											className={ clsx("control") }
											mod={ { active: !trailingActive && active === index } }
										>
											{ link.label }
										</SectionNavLink>
									)) }
								</Box>
							) }

							{ trailingLink && (
								<SectionNavLink
									ref={ setTrailingControlRef }
									href={ trailingLink.href }
									icon={ trailingLink.icon }
									className={ clsx("control", links.length > 0 && "trailingLink") }
									mod={ { active: trailingActive } }
								>
									{ trailingLink.label }
								</SectionNavLink>
							) }

							<FloatingIndicator
								target={ indicatorTarget }
								parent={ rootRef }
								className={ clsx("indicator") }
							/>
						</Box>

						{ subLinks && (
							<Box className="childRow">
								{ subLinks.map((link, index) => (
									<SectionNavLink
										key={ link.label }
										href={ link.href }
										className={ clsx("control") }
										mod={ { active: activeSubIndex === index } }
									>
										{ link.label }
									</SectionNavLink>
								)) }
							</Box>
						) }
					</nav>

					<Box className={ classes.body }>
						<SectionShellContext.Provider value={ true }>
							{ children }
						</SectionShellContext.Provider>
					</Box>
				</Box>
			</Box>
		</AppLayout>
	)
}

import { FloatingIndicator } from "@mantine/core"
import clsx from "clsx"
import { useMemo, useState } from "react"

import { Box } from "@/components"
import {
	AdjustmentsIcon,
	BuildingIcon,
	CalendarIcon,
	ClockIcon,
	NotificationIcon,
	SecurityIcon,
	UserSettingsIcon,
} from "@/components/Icons"
import { pageChrome } from "@/components/PageChrome"
import { Routes } from "@/lib"
import { useFeatures, useLocation, usePermissions } from "@/lib/hooks"

import { SettingsNavLink } from "./SettingsNavLink"
import { AppLayout } from "../AppLayout"
import * as classes from "./SettingsLayout.css"

export interface SettingsLayoutProps {
	children: React.ReactNode
}

type SettingsNavChild = {
	label: string
	href: string
}

type SettingsNavLinkItem = {
	label: string
	href: string
	icon: React.ReactNode
	matchPrefixes?: string[]
	children?: SettingsNavChild[]
}

function buildSettingsLinks(complianceFormsEnabled: boolean): SettingsNavLinkItem[] {
	const companyMatchPrefixes = [
		"/settings/company",
		"/settings/job_titles",
		"/settings/departments",
		"/settings/requirements",
		"/settings/requirement_types",
		"/settings/pipeline_stages",
		"/settings/on_call",
	]
	const companyChildren: SettingsNavChild[] = [
		{ label: "Details", href: Routes.settingsCompany() },
		{ label: "Incident Reports", href: Routes.settingsCompanyIncidentReports() },
		{ label: "Job Titles", href: Routes.settingsJobTitles() },
		{ label: "Departments", href: Routes.settingsDepartments() },
		{ label: "Requirements", href: Routes.settingsRequirements() },
		{ label: "Hiring Pipeline", href: Routes.settingsPipelineStages() },
		{ label: "On-Call", href: Routes.settingsOnCall() },
	]

	if(complianceFormsEnabled) {
		companyMatchPrefixes.push("/settings/compliance_form_templates")
		companyChildren.push({ label: "Compliance forms", href: Routes.settingsComplianceFormTemplates() })
	}

	return [
		{ label: "General", href: Routes.settingsGeneral(), icon: <AdjustmentsIcon /> },
		{
			label: "Calendar",
			href: Routes.settingsCalendar(),
			icon: <CalendarIcon />,
			matchPrefixes: ["/settings/calendar"],
			children: [
				{ label: "Display", href: Routes.settingsCalendar() },
				{ label: "Service Types", href: Routes.settingsServiceTypes() },
				{ label: "Event Categories", href: Routes.settingsEventCategories() },
				{ label: "Scheduling Alerts", href: Routes.settingsCalendarSchedulingAlerts() },
			],
		},
		{
			label: "Company",
			href: Routes.settingsCompany(),
			icon: <BuildingIcon />,
			matchPrefixes: companyMatchPrefixes,
			children: companyChildren,
		},
		{
			label: "Payroll",
			href: Routes.settingsPayrollSchedule(),
			icon: <ClockIcon />,
			matchPrefixes: ["/settings/payroll"],
			children: [
				{ label: "Pay Schedule", href: Routes.settingsPayrollSchedule() },
				{ label: "Overtime", href: Routes.settingsPayrollOvertime() },
				{ label: "IHSS", href: Routes.settingsPayrollIhss() },
			],
		},
		{ label: "Notifications", href: Routes.settingsNotifications(), icon: <NotificationIcon /> },
		{
			label: "Security",
			href: Routes.settingsSecurityAuthentication(),
			icon: <SecurityIcon />,
			matchPrefixes: ["/settings/security", "/settings/people"],
			children: [
				{ label: "Authentication", href: Routes.settingsSecurityAuthentication() },
				{ label: "People", href: Routes.settingsPeople() },
				{ label: "Audit", href: Routes.settingsSecurityAudit() },
			],
		},
	]
}

const userSettingsLink: SettingsNavLinkItem = {
	label: "User Settings",
	href: Routes.settingsUserAppearance(),
	icon: <UserSettingsIcon />,
	matchPrefixes: ["/settings/user"],
	children: [
		{ label: "Appearance", href: Routes.settingsUserAppearance() },
		{ label: "Security", href: Routes.settingsUserSecurity() },
		{ label: "Sessions", href: Routes.settingsUserSessions() },
	],
}

function matchesPrefix(prefix: string, path: string) {
	return path === prefix || path.startsWith(`${prefix}/`)
}

function isParentActive(link: SettingsNavLinkItem, path: string) {
	if(link.matchPrefixes?.length) {
		return link.matchPrefixes.some(prefix => matchesPrefix(prefix, path))
	}
	return matchesPrefix(link.href, path)
}

function activeChildIndex(subLinks: SettingsNavChild[], path: string) {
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

export function SettingsLayout({ children }: SettingsLayoutProps) {
	const { pathname } = useLocation()
	const { enabled } = useFeatures()
	const { can } = usePermissions()
	const canManageSettings = can("settings", "index")
	const links = useMemo(
		() => canManageSettings ? buildSettingsLinks(enabled("compliance_forms")) : [],
		[canManageSettings, enabled],
	)

	const [rootRef, setRootRef] = useState<HTMLElement | null>(null)
	const [controlsRefs, setControlsRefs] = useState<Record<string, HTMLAnchorElement | null>>({})
	const [userControlRef, setUserControlRef] = useState<HTMLAnchorElement | null>(null)
	const active = links.findIndex(link => isParentActive(link, pathname))
	const userActive = isParentActive(userSettingsLink, pathname)
	const activeLink = userActive ? userSettingsLink : links[active]
	const subLinks = activeLink?.children
	const activeSubIndex = subLinks ? activeChildIndex(subLinks, pathname) : -1
	const indicatorTarget = userActive ? userControlRef : controlsRefs[active]

	const setControlRef = (index: number) => (node: HTMLAnchorElement) => {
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
								<Box className="companyLinks">
									{ links.map((link, index) => (
										<SettingsNavLink
											ref={ setControlRef(index) }
											key={ link.label }
											href={ link.href }
											icon={ link.icon }
											className={ clsx("control") }
											mod={ { active: !userActive && active === index } }
										>
											{ link.label }
										</SettingsNavLink>
									)) }
								</Box>
							) }

							<SettingsNavLink
								ref={ setUserControlRef }
								href={ userSettingsLink.href }
								icon={ userSettingsLink.icon }
								className={ clsx("control", links.length > 0 && "userSettingsLink") }
								mod={ { active: userActive } }
							>
								{ userSettingsLink.label }
							</SettingsNavLink>

							<FloatingIndicator
								target={ indicatorTarget }
								parent={ rootRef }
								className={ clsx("indicator") }
							/>
						</Box>

						{ subLinks && (
							<Box className="childRow">
								{ subLinks.map((link, index) => (
									<SettingsNavLink
										key={ link.label }
										href={ link.href }
										className={ clsx("control") }
										mod={ { active: activeSubIndex === index } }
									>
										{ link.label }
									</SettingsNavLink>
								)) }
							</Box>
						) }
					</nav>

					<Box className={ classes.body }>
						{ children }
					</Box>
				</Box>
			</Box>
		</AppLayout>
	)
}

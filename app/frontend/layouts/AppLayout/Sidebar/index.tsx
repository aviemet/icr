import clsx from "clsx"
import { useTranslation } from "react-i18next"

import {
	Group,
	AppShell,
	Flex,
	Link,
	Text,
	Divider,
} from "@/components"
import {
	ApplicantIcon,
	BuildingIcon,
	CalendarIcon,
	CheckIcon,
	ClientIcon,
	ClockIcon,
	DashboardIcon,
	EmployeeIcon,
	HomeIcon,
	PeopleIcon,
	ReportIcon,
	SettingsIcon,
	TimeOffIcon,
	TrainingIcon,
} from "@/components/Icons"
import { AlertsBell } from "@/features/Alerts"
import { buildOperationsLinks } from "@/layouts/OperationsLayout/operationsLinks"
import { IconProvider } from "@/layouts/Providers/IconProvider"
import { matchesAtPosition, Routes } from "@/lib"
import { useFeatures, useLocation, usePageProps, usePermissions } from "@/lib/hooks"
import { useStore } from "@/lib/store"

import { ToggleSidebarButton } from "../ToggleSidebarButton"
import { MenuLink } from "./MenuLink"
import * as classes from "../AppLayout.css"
import { buildPayrollLinks, type PayrollNavLink } from "./payrollLinks"
import { UserMenu } from "./UserMenu"

const payrollChildIcons: Record<PayrollNavLink["key"], React.ReactNode> = {
	periods: <CalendarIcon />,
	clock: <ClockIcon />,
	evv_review: <CheckIcon />,
}

export function Sidebar() {
	const { t } = useTranslation()
	const { auth: { user, own_employee_slug, own_client_slug } } = usePageProps()
	const { can } = usePermissions()
	const { enabled } = useFeatures()
	const { sidebarOpen, siteTitle } = useStore()
	const { paths } = useLocation()
	const ownEmployeeHref = own_employee_slug
		? Routes.employee(own_employee_slug)
		: null
	const operationsLinks = buildOperationsLinks(can, enabled, t)
	const operationsActive = operationsLinks.some(link => link.isActive(paths))
	const ownClientHref = own_client_slug
		? Routes.client(own_client_slug)
		: null
	const profileHref = ownEmployeeHref || ownClientHref
	const payrollNav = buildPayrollLinks(can, enabled, t)

	return (
		<IconProvider size="1.2rem">
			<AppShell.Navbar
				p={ 0 }
				hidden={ !sidebarOpen }
				className={ clsx(classes.navbar, { closed: !sidebarOpen }) }
			>
				<AppShell.Section p="xs" mb={ sidebarOpen ? "xs" : 0 } className="header-section">
					{ sidebarOpen
						? (
							<>
								<Group justify="space-between">
									<AlertsBell />
									<ToggleSidebarButton />
								</Group>
								<Group gap="sm" wrap="nowrap" justify="center" align="center" mt="lg" mb="xs">
									<UserMenu />
									<Flex direction="column" wrap="nowrap" className="hidden-when-closed">
										<Text size="xl" fw={ 700 }>{ siteTitle }</Text>
										{ profileHref
											? (
												<Link href={ profileHref } size="sm" c="inherit">
													{ user?.person?.name }
												</Link>
											)
											: <Text size="sm">{ user?.person?.name }</Text> }
									</Flex>
								</Group>
							</>
						)
						: (
							<Flex direction="column" align="center" gap="xxs">
								<ToggleSidebarButton />
								<AlertsBell />
								<UserMenu />
							</Flex>
						) }
				</AppShell.Section>

				<Divider />

				<AppShell.Section
					p={ 0 }
					pt={ sidebarOpen ? 0 : "xxs" }
					mt={ sidebarOpen ? "xs" : 0 }
					grow
					className={ clsx(classes.nav, "nav-section") }
				>
					<ul>
						<MenuLink
							label={ t("views.common.sidebar.dashboard") }
							href={ Routes.root() }
							leftSection={ <DashboardIcon /> }
							active={ matchesAtPosition(paths, [0, ""]) }
						/>
						{ can("clients", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.clients") }
								href={ Routes.clients() }
								leftSection={ <ClientIcon /> }
								menuKey="clients"
								active={ matchesAtPosition(paths, [0, "clients"]) }
							>
								{ can("households", "index") && (
									<MenuLink
										label={ t("views.common.sidebar.households") }
										href={ Routes.households() }
										leftSection={ <HomeIcon /> }
										active={ matchesAtPosition(paths, [0, "households"]) }
									/>
								) }
								{ can("clients_managers", "index") && (
									<MenuLink
										label={ t("views.common.sidebar.caseloads") }
										href={ Routes.caseloads() }
										leftSection={ <PeopleIcon /> }
										active={ matchesAtPosition(paths, [0, "caseloads"]) }
									/>
								) }
							</MenuLink>
						) }
						{ can("employees", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.employees") }
								href={ Routes.employees() }
								leftSection={ <EmployeeIcon /> }
								menuKey="employees"
								active={
									matchesAtPosition(paths, [0, "employees"]) &&
								!matchesAtPosition(paths, [1, "applicants"]) &&
								!matchesAtPosition(paths, [1, "trainings"])
								}
							>
								{ can("employees", "directory") && (
									<MenuLink
										label={ t("views.common.sidebar.applicants") }
										href={ Routes.applicants() }
										leftSection={ <ApplicantIcon /> }
										active={ matchesAtPosition(paths, [0, "employees"]) && matchesAtPosition(paths, [1, "applicants"]) }
									/>
								) }
								{ can("employee/trainings", "index") && (
									<MenuLink
										label={ t("views.common.sidebar.training") }
										href={ Routes.trainings() }
										leftSection={ <TrainingIcon /> }
										active={ matchesAtPosition(paths, [1, "trainings"]) }
									/>
								) }
								{ (can("time_off/requests", "create") || can("time_off/requests", "index") || can("time_off/requests", "show")) && (
									<MenuLink
										label={ t("views.time_off.index.title") }
										href={ Routes.timeOffRequests() }
										leftSection={ <TimeOffIcon /> }
										active={ matchesAtPosition(paths, [0, "time_off"]) }
									/>
								) }
							</MenuLink>
						) }
						{ payrollNav && (
							<MenuLink
								label={ t("views.common.sidebar.payroll") }
								href={ payrollNav.href }
								leftSection={ <ClockIcon /> }
								menuKey="payroll"
								active={ payrollNav.isActive(paths) }
							>
								{ payrollNav.children.map(link => (
									<MenuLink
										key={ link.key }
										label={ link.label }
										href={ link.href }
										leftSection={ payrollChildIcons[link.key] }
										active={ link.isActive(paths) }
									/>
								)) }
							</MenuLink>
						) }
						{ can("report_definitions", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.reports") }
								href={ Routes.reportDefinitions() }
								leftSection={ <ReportIcon /> }
								active={ matchesAtPosition(paths, [0, "reports"]) }
							/>
						) }
						{ operationsLinks.length > 0 && (
							<MenuLink
								label={ t("views.common.sidebar.operations") }
								href={ Routes.operations() }
								leftSection={ <BuildingIcon /> }
								active={ operationsActive }
							/>
						) }
					</ul>
				</AppShell.Section>
				<AppShell.Section p={ 0 } className={ clsx(classes.nav, "nav-section") }>
					<ul>
						<MenuLink
							label={ t("views.common.sidebar.settings") }
							href={ Routes.settings() }
							leftSection={ <SettingsIcon /> }
							active={ matchesAtPosition(paths, [0, "settings"]) }
						/>
					</ul>
				</AppShell.Section>

			</AppShell.Navbar>
		</IconProvider>
	)
}

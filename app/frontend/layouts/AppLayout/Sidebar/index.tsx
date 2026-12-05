import clsx from "clsx"
import { useTranslation } from "react-i18next"

import {
	Group,
	AppShell,
	Flex,
	Text,
	Divider,
} from "@/components"
import { CalendarIcon, ClientIcon, ClockIcon, DashboardIcon, DoctorIcon, EmployeeIcon, HelpingIcon, PeopleIcon, PhoneIcon, ReportIcon, SettingsIcon, WarningTriangleIcon } from "@/components/Icons"
import { AlertsBell } from "@/features/Alerts"
import { IconProvider } from "@/layouts/Providers/IconProvider"
import { matchesAtPosition, Routes } from "@/lib"
import { useFeatures, useLocation, usePageProps, usePermissions } from "@/lib/hooks"
import { useStore } from "@/lib/store"

import { ToggleSidebarButton } from "../ToggleSidebarButton"
import { MenuLink } from "./MenuLink"
import * as classes from "../AppLayout.css"
import { UserMenu } from "./UserMenu"

export function Sidebar() {
	const { t } = useTranslation()
	const { auth: { user } } = usePageProps()
	const { can } = usePermissions()
	const { enabled } = useFeatures()
	const { sidebarOpen, siteTitle } = useStore()
	const { paths } = useLocation()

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
										<Text size="sm">{ user?.person?.name }</Text>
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
										active={ matchesAtPosition(paths, [0, "households"]) }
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
								<MenuLink
									label={ t("views.common.sidebar.applicants") }
									href={ Routes.applicants() }
									active={ matchesAtPosition(paths, [1, "applicants"]) }
								/>
								{ can("employee/trainings", "index") && (
									<MenuLink
										label={ t("views.common.sidebar.training") }
										href={ Routes.trainings() }
										active={ matchesAtPosition(paths, [1, "trainings"]) }
									/>
								) }
							</MenuLink>
						) }
						{ can("clients_managers", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.caseloads") }
								href={ Routes.caseloads() }
								leftSection={ <PeopleIcon /> }
								active={ matchesAtPosition(paths, [0, "caseloads"]) }
							/>
						) }
						{ can("timesheets", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.payroll") }
								href={ Routes.payrollPeriods() }
								leftSection={ <ClockIcon /> }
								active={ matchesAtPosition(paths, [0, "payroll"]) }
							/>
						) }
						{ (can("time_off/requests", "create") || can("time_off/requests", "index") || can("time_off/requests", "show")) && (
							<MenuLink
								label={ t("views.time_off.index.title") }
								href={ Routes.timeOffRequests() }
								leftSection={ <CalendarIcon /> }
								active={ matchesAtPosition(paths, [0, "time_off_requests"]) }
							/>
						) }
						{ can("report_definitions", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.reports") }
								href={ Routes.reportDefinitions() }
								leftSection={ <ReportIcon /> }
								active={ matchesAtPosition(paths, [0, "reports"]) }
							/>
						) }
						{ enabled("vendors") && can("vendors", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.vendors") }
								href={ Routes.vendors() }
								leftSection={ <HelpingIcon /> }
								active={ matchesAtPosition(paths, [0, "vendors"]) }
							/>
						) }
						{ can("incident_reports", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.incident_reports") }
								href={ Routes.incidentReports() }
								leftSection={ <WarningTriangleIcon /> }
								active={ matchesAtPosition(paths, [0, "incident_reports"]) }
							/>
						) }
						{ can("on_call/log_entries", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.on_call_log") }
								href={ Routes.onCallLogEntries() }
								leftSection={ <PhoneIcon /> }
								active={ matchesAtPosition(paths, [0, "on_call"]) }
							/>
						) }
						{ can("doctors", "index") && (
							<MenuLink
								label={ t("views.common.sidebar.doctors") }
								href={ Routes.doctors() }
								leftSection={ <DoctorIcon /> }
								active={ matchesAtPosition(paths, [0, "doctors"]) }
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

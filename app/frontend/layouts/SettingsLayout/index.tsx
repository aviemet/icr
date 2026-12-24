import { useMemo } from "react"

import {
	AdjustmentsIcon,
	BuildingIcon,
	CalendarIcon,
	ClockIcon,
	MedicationIcon,
	NotificationIcon,
	SecurityIcon,
	UserSettingsIcon,
} from "@/components/Icons"
import { Routes } from "@/lib"
import { useFeatures, usePermissions } from "@/lib/hooks"

import {
	TabbedSectionLayout,
	type SectionNavChild,
	type SectionNavLinkItem,
} from "../TabbedSectionLayout"

export interface SettingsLayoutProps {
	children: React.ReactNode
}

function buildSettingsLinks(complianceFormsEnabled: boolean, medicationsEnabled: boolean, evvEnabled: boolean): SectionNavLinkItem[] {
	const payrollChildren: SectionNavChild[] = [
		{ label: "Pay Schedule", href: Routes.settingsPayrollSchedule() },
		{ label: "Overtime", href: Routes.settingsPayrollOvertime() },
		{ label: "IHSS", href: Routes.settingsPayrollIhss() },
	]
	if(evvEnabled) {
		payrollChildren.push({ label: "Clock and EVV", href: Routes.settingsPayrollEvv() })
	}

	const companyMatchPrefixes = [
		"/settings/company",
		"/settings/job_titles",
		"/settings/departments",
		"/settings/requirements",
		"/settings/requirement_types",
		"/settings/on_call",
		"/settings/matching_tags",
		"/settings/isp_templates",
	]
	const companyChildren: SectionNavChild[] = [
		{ label: "Details", href: Routes.settingsCompany() },
		{ label: "Incident Reports", href: Routes.settingsCompanyIncidentReports() },
		{ label: "Service Notes", href: Routes.settingsCompanyServiceNotes() },
		{ label: "Departments", href: Routes.settingsDepartments() },
		{ label: "Job Titles", href: Routes.settingsJobTitles() },
		{ label: "Requirements", href: Routes.settingsRequirements() },
		{ label: "On-Call", href: Routes.settingsOnCall() },
		{ label: "Matching Tags", href: Routes.settingsMatchingTags() },
		{ label: "ISP Templates", href: Routes.settingsIspTemplates() },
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
			children: payrollChildren,
		},
		...(medicationsEnabled
			? [{ label: "Medications", href: Routes.settingsMedications(), icon: <MedicationIcon /> }]
			: []),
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

const userSettingsLink: SectionNavLinkItem = {
	label: "User Settings",
	href: Routes.settingsUserAppearance(),
	icon: <UserSettingsIcon />,
	matchPrefixes: ["/settings/user"],
	children: [
		{ label: "Appearance", href: Routes.settingsUserAppearance() },
		{ label: "Security", href: Routes.settingsUserSecurity() },
		{ label: "Sessions", href: Routes.settingsUserSessions() },
		{ label: "Notifications", href: Routes.settingsUserNotifications() },
	],
}

export function SettingsLayout({ children }: SettingsLayoutProps) {
	const { enabled } = useFeatures()
	const { can } = usePermissions()
	const canManageSettings = can("settings", "index")
	const links = useMemo(
		() => canManageSettings ? buildSettingsLinks(enabled("compliance_forms"), enabled("medication_administration"), enabled("evv_clock")) : [],
		[canManageSettings, enabled],
	)

	return (
		<TabbedSectionLayout links={ links } trailingLink={ userSettingsLink }>
			{ children }
		</TabbedSectionLayout>
	)
}

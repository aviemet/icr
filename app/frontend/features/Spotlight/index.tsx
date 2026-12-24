import { router } from "@inertiajs/react"
import { Loader } from "@mantine/core"
import { Spotlight, type SpotlightActionData } from "@mantine/spotlight"
import React, { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { SearchIcon, DashboardIcon, ClientIcon, DoctorIcon, EmployeeIcon, SettingsIcon, ClockIcon, HelpingIcon, PeopleIcon, ReportIcon, WarningTriangleIcon, CalendarIcon, UserSettingsIcon, MedicationIcon, NotificationIcon } from "@/components/Icons"
import { employeeShowPath } from "@/domains/Employees/employeeRecordPaths"
import { payrollNavHref } from "@/domains/PayPeriods/payrollNavHref"
import { Routes } from "@/lib"
import { useDebouncedValue, useFeatures, usePermissions } from "@/lib/hooks"
import { i18n } from "@/lib/i18n"
import { useGetSpotlights } from "@/queries"

export function SpotlightComponent() {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const { enabled } = useFeatures()

	const [query, setQuery] = useState("")
	const [debouncedQuery] = useDebouncedValue(query, 400)

	const {
		data,
		isLoading,
		isFetching,
		isPending,
		isSuccess,
	} = useGetSpotlights({ q: debouncedQuery })

	const staticActions = useMemo<SpotlightActionData[]>(() => {
		const spotlightStaticActions: SpotlightActionData[] = [
			{
				id: "dashboard",
				label: "Dashboard",
				description: "Go to dashboard",
				onClick: () => router.visit(Routes.root()),
				leftSection: <DashboardIcon />,
			},
		]

		if(enabled("evv_clock") && can("clock_entries", "create")) {
			spotlightStaticActions.push({
				id: "clock",
				label: t("views.common.sidebar.clock"),
				description: t("views.evv.clock.spotlight_description"),
				onClick: () => router.visit(Routes.clock()),
				leftSection: <ClockIcon />,
			})
		}

		if(enabled("medication_administration") && can("mar/administrations", "oversee")) {
			spotlightStaticActions.push({
				id: "mar_oversight",
				label: "Medication Oversight",
				description: "Review overdue, missed, and discrepant medication records",
				onClick: () => router.visit(Routes.marOversight()),
				leftSection: <MedicationIcon />,
			})
		}

		spotlightStaticActions.push({
			id: "notifications",
			label: "Notifications",
			description: "View your notifications",
			onClick: () => router.visit(Routes.notifications()),
			leftSection: <NotificationIcon />,
		})

		if(can("clients", "index")) {
			spotlightStaticActions.push({
				id: "clients",
				label: "Clients",
				description: "View clients",
				onClick: () => router.visit(Routes.clients()),
				leftSection: <ClientIcon />,
			})
		}

		if(can("employees", "index")) {
			spotlightStaticActions.push({
				id: "employees",
				label: "Employees",
				description: "View employees",
				onClick: () => router.visit(Routes.employees()),
				leftSection: <EmployeeIcon />,
			})
		}

		if(can("employees", "directory")) {
			spotlightStaticActions.push({
				id: "applicants",
				label: "Applicants",
				description: "View applicants",
				onClick: () => router.visit(Routes.applicants()),
				leftSection: <EmployeeIcon />,
			})
		}

		if(can("employee/trainings", "index")) {
			spotlightStaticActions.push({
				id: "trainings",
				label: "Employee trainings",
				description: "View employee trainings",
				onClick: () => router.visit(Routes.trainings()),
			})
		}

		if(can("clients_managers", "index")) {
			spotlightStaticActions.push({
				id: "caseloads",
				label: "Caseloads",
				description: "View caseloads",
				onClick: () => router.visit(Routes.caseloads()),
				leftSection: <PeopleIcon />,
			})
		}

		const payrollHref = payrollNavHref(can)
		if(payrollHref) {
			spotlightStaticActions.push({
				id: "payroll",
				label: "Payroll",
				description: "View payroll",
				onClick: () => router.visit(payrollHref),
				leftSection: <ClockIcon />,
			})
		}

		if(can("time_off/requests", "create") || can("time_off/requests", "index") || can("time_off/requests", "show")) {
			spotlightStaticActions.push({
				id: "time-off",
				label: t("views.time_off.index.title"),
				description: t("views.time_off.index.spotlight_description"),
				onClick: () => router.visit(Routes.timeOffRequests()),
				leftSection: <CalendarIcon />,
			})
		}

		if(can("report_definitions", "index")) {
			spotlightStaticActions.push({
				id: "reports",
				label: "Reports",
				description: "Run reports",
				onClick: () => router.visit(Routes.reportDefinitions()),
				leftSection: <ReportIcon />,
			})
		}

		if(enabled("vendors") && can("vendors", "index")) {
			spotlightStaticActions.push({
				id: "vendors",
				label: "Vendors",
				description: "View vendors",
				onClick: () => router.visit(Routes.vendors()),
				leftSection: <HelpingIcon />,
			})
		}

		if(can("incident_reports", "index")) {
			spotlightStaticActions.push({
				id: "incident-reports",
				label: "Incident Reports",
				description: "View incident reports",
				onClick: () => router.visit(Routes.incidentReports()),
				leftSection: <WarningTriangleIcon />,
			})
		}

		if(can("doctors", "index")) {
			spotlightStaticActions.push({
				id: "doctors",
				label: "Doctors",
				description: "View doctors",
				onClick: () => router.visit(Routes.doctors()),
				leftSection: <DoctorIcon />,
			})
		}

		if(can("settings", "index")) {
			spotlightStaticActions.push({
				id: "settings",
				label: "Settings",
				description: "Application settings",
				onClick: () => router.visit(Routes.settings()),
				leftSection: <SettingsIcon />,
			})
		}

		spotlightStaticActions.push({
			id: "user-settings",
			label: "User Settings",
			description: "Appearance, security and sessions",
			onClick: () => router.visit(Routes.settingsUserAppearance()),
			leftSection: <UserSettingsIcon />,
		})

		return spotlightStaticActions
	}, [can, enabled, t])

	const handleQueryChange = (value: string) => {
		setQuery(value)
	}

	const remoteActions = useMemo<SpotlightActionData[]>(() => {
		if(!debouncedQuery.trim()) return []
		if(!isSuccess || !data) return []

		return data.map((item): SpotlightActionData => {
			if("first_name" in item) {
				const label =
					item.name
					|| item.full_name
					|| [item.first_name, item.last_name].filter(Boolean).join(" ")
					|| "Unknown"

				const itemType = typeof item.type === "string" ? item.type : ""
				let description = itemType.charAt(0).toUpperCase() + itemType.slice(1)
				if(
					item.type === "employee"
					&& "eligible_for_hire" in item
					&& item.eligible_for_hire === false
				) {
					description = i18n.t("views.employees.ineligible_for_hire.spotlight")
				}

				const visit = () => {
					if("slug" in item && item.type === "employee") {
						const status = "status" in item && typeof item.status === "string" ? item.status : "employed"
						router.visit(employeeShowPath({ slug: item.slug, status }))
					}
					if("slug" in item && item.type === "client") router.visit(Routes.client(item.slug))
					if("slug" in item && item.type === "doctor") router.visit(Routes.doctor(item.slug))
				}

				return {
					id: `${String(item.type)}-${"slug" in item ? item.slug : ""}`,
					label,
					description,
					onClick: visit,
				}
			}

			if("name" in item && "slug" in item && item.type === "report") {
				return {
					id: `report-${item.slug}`,
					label: item.name,
					description: "description" in item && item.description ? item.description : "Report",
					onClick: () => router.visit(Routes.reportDefinition(item.slug)),
					leftSection: <ReportIcon />,
				}
			}

			if("name" in item && "slug" in item && item.type === "household") {
				return {
					id: `household-${item.slug}`,
					label: item.name,
					description: "Household",
					onClick: () => router.visit(Routes.household(item.slug)),
				}
			}

			if("name" in item && "slug" in item && item.type === "vendor") {
				return {
					id: `vendor-${item.slug}`,
					label: item.name,
					description: "Vendor",
					onClick: () => router.visit(Routes.vendor(item.slug)),
				}
			}

			if("id" in item && item.type === "training") {
				return {
					id: `training-${item.id}`,
					label: item.name || "Training",
					description: "Training",
					onClick: () => router.visit(Routes.training(item.id)),
				}
			}

			return {
				id: "unknown",
				label: "Unknown",
				description: "",
				onClick: () => {},
			}
		})
	}, [debouncedQuery, isSuccess, data])

	const actions = useMemo<SpotlightActionData[]>(() => {
		if(!debouncedQuery.trim()) return staticActions
		return [...staticActions, ...remoteActions]
	}, [staticActions, remoteActions, debouncedQuery])

	const loadingWhileTyping = !!query.trim() && debouncedQuery !== query
	const loading = loadingWhileTyping || isLoading || isFetching || isPending

	return (
		<Spotlight
			query={ query }
			onQueryChange={ handleQueryChange }
			actions={ actions }
			nothingFound={ loading ? <Loader size="sm" /> : "No results" }
			highlightQuery
			searchProps={ {
				leftSection: <SearchIcon />,
				placeholder: "Search pages...",
			} }
		/>
	)
}

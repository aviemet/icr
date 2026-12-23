import { type TFunction } from "i18next"

import {
	DashboardIcon,
	DoctorIcon,
	HelpingIcon,
	MedicationIcon,
	PhoneIcon,
	WarningTriangleIcon,
} from "@/components/Icons"
import { matchesAtPosition, Routes } from "@/lib"
import { type FeatureKey } from "@/lib/hooks/useFeatures"

import { type SectionNavLinkItem } from "../TabbedSectionLayout"

export interface OperationsLinkItem extends SectionNavLinkItem {
	isActive: (paths: string[]) => boolean
}

type PermissionCheck = (resource: string, action: string) => boolean
type FeatureCheck = (feature: FeatureKey) => boolean

export function buildOperationsLinks(
	can: PermissionCheck,
	enabled: FeatureCheck,
	t: TFunction,
): OperationsLinkItem[] {
	const links: OperationsLinkItem[] = []

	if(can("incident_reports", "index")) {
		links.push({
			label: t("views.common.sidebar.incident_reports"),
			href: Routes.incidentReports(),
			icon: <WarningTriangleIcon />,
			matchPrefixes: ["/incident_reports"],
			isActive: paths => matchesAtPosition(paths, [0, "incident_reports"]),
		})
	}

	if(can("on_call/log_entries", "index")) {
		links.push({
			label: t("views.common.sidebar.on_call_log"),
			href: Routes.onCallLogEntries(),
			icon: <PhoneIcon />,
			matchPrefixes: ["/on_call"],
			isActive: paths => matchesAtPosition(paths, [0, "on_call"]),
		})
	}

	if(enabled("medication_administration") && can("mar/administrations", "oversee")) {
		links.push({
			label: t("views.common.sidebar.mar_oversight"),
			href: Routes.marOversight(),
			icon: <MedicationIcon />,
			matchPrefixes: ["/mar"],
			isActive: paths => matchesAtPosition(paths, [0, "mar"]),
		})
	}

	if(can("doctors", "index")) {
		links.push({
			label: t("views.common.sidebar.doctors"),
			href: Routes.doctors(),
			icon: <DoctorIcon />,
			matchPrefixes: ["/doctors"],
			isActive: paths => matchesAtPosition(paths, [0, "doctors"]),
		})
	}

	if(enabled("vendors") && can("vendors", "index")) {
		links.push({
			label: t("views.common.sidebar.vendors"),
			href: Routes.vendors(),
			icon: <HelpingIcon />,
			matchPrefixes: ["/vendors"],
			isActive: paths => matchesAtPosition(paths, [0, "vendors"]),
		})
	}

	if(links.length === 0) return links

	return [
		{
			label: t("views.operations.overview.tab"),
			href: Routes.operations(),
			icon: <DashboardIcon />,
			matchPrefixes: ["/operations"],
			isActive: paths => matchesAtPosition(paths, [0, "operations"]),
		},
		...links,
	]
}

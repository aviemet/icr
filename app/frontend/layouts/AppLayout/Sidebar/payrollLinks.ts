import { type TFunction } from "i18next"

import { payrollNavHref } from "@/domains/PayPeriods/payrollNavHref"
import { matchesAtPosition, Routes } from "@/lib"
import { type FeatureKey } from "@/lib/hooks/useFeatures"

type PermissionCheck = (resource: string, action: string) => boolean
type FeatureCheck = (feature: FeatureKey) => boolean

export interface PayrollNavLink {
	key: "periods" | "clock" | "evv_review"
	label: string
	href: string
	isActive: (paths: string[]) => boolean
}

export interface PayrollNav {
	href: string
	children: PayrollNavLink[]
	isActive: (paths: string[]) => boolean
}

export function buildPayrollLinks(can: PermissionCheck, enabled: FeatureCheck, t: TFunction): PayrollNav | null {
	const links: PayrollNavLink[] = []
	const periodsHref = payrollNavHref(can)

	if(periodsHref) {
		links.push({
			key: "periods",
			label: t("views.common.sidebar.pay_periods"),
			href: periodsHref,
			isActive: paths => matchesAtPosition(paths, [0, "payroll"]),
		})
	}

	if(enabled("evv_clock") && can("clock_entries", "create")) {
		links.push({
			key: "clock",
			label: t("views.common.sidebar.clock"),
			href: Routes.clock(),
			isActive: paths => matchesAtPosition(paths, [0, "clock"]),
		})
	}

	if(enabled("evv_clock") && can("clock_entries", "review")) {
		links.push({
			key: "evv_review",
			label: t("views.common.sidebar.evv_review"),
			href: Routes.evvReview(),
			isActive: paths => matchesAtPosition(paths, [0, "evv"]),
		})
	}

	const [primary, ...children] = links
	if(!primary) return null

	return {
		href: primary.href,
		children,
		isActive: primary.isActive,
	}
}

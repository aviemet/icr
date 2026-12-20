import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { useFeatures, usePermissions } from "@/lib/hooks"

import { TabbedSectionLayout } from "../TabbedSectionLayout"
import { buildOperationsLinks } from "./operationsLinks"

export interface OperationsLayoutProps {
	children: React.ReactNode
}

export function OperationsLayout({ children }: OperationsLayoutProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const { enabled } = useFeatures()
	const links = useMemo(
		() => buildOperationsLinks(can, enabled, t),
		[can, enabled, t],
	)

	return (
		<TabbedSectionLayout links={ links }>
			{ children }
		</TabbedSectionLayout>
	)
}

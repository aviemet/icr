import { useTranslation } from "react-i18next"

import { Anchor, Group } from "@/components"

interface SirExportTarget {
	label: string
	href: string
}

interface SirExportLinksProps {
	exports: SirExportTarget[]
}

export function SirExportLinks({ exports }: SirExportLinksProps) {
	const { t } = useTranslation()

	if(exports.length === 0) return null

	return (
		<Group gap="sm">
			{ exports.map(target => (
				<Anchor key={ target.href } href={ target.href }>
					{ t("views.incident_reports.show.export_sir") } { target.label }
				</Anchor>
			)) }
		</Group>
	)
}

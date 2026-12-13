import { useTranslation } from "react-i18next"

import { Button, Menu } from "@/components"
import { DownloadIcon, DownArrowIcon } from "@/components/Icons"

interface SirExportTarget {
	label: string
	href: string
}

interface SirExportLinksProps {
	exports: SirExportTarget[]
}

export function SirExportLinks({ exports }: SirExportLinksProps) {
	const { t } = useTranslation()
	const label = t("views.incident_reports.show.export_sir")

	if(exports.length === 0) return null

	if(exports.length === 1) {
		return (
			<Button
				component="a"
				href={ exports[0].href }
				variant="light"
				size="sm"
				leftSection={ <DownloadIcon size={ 14 } /> }
			>
				{ label }
			</Button>
		)
	}

	return (
		<Menu position="bottom-end">
			<Menu.Target>
				<Button
					variant="light"
					size="sm"
					leftSection={ <DownloadIcon size={ 14 } /> }
					rightSection={ <DownArrowIcon size={ 14 } /> }
				>
					{ label }
				</Button>
			</Menu.Target>
			<Menu.Dropdown>
				{ exports.map(target => (
					<Menu.Item
						key={ target.href }
						href={ target.href }
						external
					>
						{ target.label }
					</Menu.Item>
				)) }
			</Menu.Dropdown>
		</Menu>
	)
}

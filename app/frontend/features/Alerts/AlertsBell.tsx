import { useTranslation } from "react-i18next"

import { ActionIcon, Indicator, Link, Popover, Stack, Text } from "@/components"
import { NotificationIcon } from "@/components/Icons"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

import { AlertItem } from "./AlertItem"

interface AlertsBellProps {
	onDark?: boolean
}

export function AlertsBell({ onDark = false }: AlertsBellProps) {
	const { t } = useTranslation()
	const { alerts = [] } = usePageProps()

	return (
		<Popover position="bottom-start" width={ 320 } shadow="md" withArrow>
			<Popover.Target>
				<Indicator
					label={ alerts.length }
					disabled={ alerts.length === 0 }
					color="red"
					size={ 16 }
					offset={ 2 }
				>
					<ActionIcon
						size="sm"
						variant="subtle"
						color={ onDark ? "white" : "gray" }
						aria-label={ t("views.common.alerts.aria_label", { count: alerts.length }) }
					>
						<NotificationIcon size={ 18 } />
					</ActionIcon>
				</Indicator>
			</Popover.Target>
			<Popover.Dropdown>
				<Stack gap="sm">
					<Text size="sm" fw={ 600 }>{ t("views.common.alerts.title") }</Text>
					{ alerts.length === 0
						? <Text size="sm" c="dimmed">{ t("views.common.alerts.empty") }</Text>
						: alerts.map(alert => <AlertItem key={ alert.key } alert={ alert } />) }
					<Link href={ Routes.notifications() } size="sm" underline="hover">
						{ t("views.common.alerts.view_all") }
					</Link>
				</Stack>
			</Popover.Dropdown>
		</Popover>
	)
}

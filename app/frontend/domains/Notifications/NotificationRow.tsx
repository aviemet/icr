import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Badge, Button, Group, Link, Stack, Text } from "@/components"
import { RecordRow } from "@/features"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"

const SEVERITY_COLORS: Record<string, string> = {
	critical: "red",
	warning: "yellow",
	info: "blue",
}

interface NotificationRowProps {
	notification: Schema.NotificationsPersisted
}

export function NotificationRow({ notification }: NotificationRowProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const needsAcknowledgement = notification.requires_acknowledgement && !notification.acknowledged_at
	const unread = !notification.read_at

	const post = (url: string) => router.post(url, {}, { preserveScroll: true })

	const open = () => {
		if(!notification.href) return
		if(unread) {
			router.post(Routes.readNotification(notification.id), {}, {
				onSuccess: () => router.visit(notification.href ?? Routes.notifications()),
			})
			return
		}
		router.visit(notification.href)
	}

	return (
		<RecordRow
			tone={ needsAcknowledgement ? "danger" : "default" }
			title={ (
				<Group gap="xs" wrap="nowrap">
					{ unread && <Badge size="xs" variant="filled" color="blue">{ t("views.notifications.new") }</Badge> }
					<Badge size="sm" variant="light" color={ SEVERITY_COLORS[notification.severity] ?? "gray" }>
						{ t(`views.notifications.severity.${notification.severity}`) }
					</Badge>
					{ notification.href
						? <Link href={ notification.href } onClick={ event => {
							event.preventDefault()
							open()
						} }>{ notification.title }</Link>
						: <Text fw={ unread ? 600 : 400 }>{ notification.title }</Text> }
				</Group>
			) }
			meta={ (
				<Stack gap={ 2 }>
					{ notification.body && <Text size="sm">{ notification.body }</Text> }
					<Text size="xs" c="dimmed">
						{ agencyTime.dateTime(notification.created_at) }
						{ notification.acknowledged_at && ` - ${t("views.notifications.acknowledged_at", { time: agencyTime.dateTime(notification.acknowledged_at) })}` }
					</Text>
				</Stack>
			) }
			actions={ (
				<Group gap="xs">
					{ needsAcknowledgement && (
						<Button size="xs" color="red" onClick={ () => post(Routes.acknowledgeNotification(notification.id)) }>
							{ t("views.notifications.acknowledge") }
						</Button>
					) }
					{ unread && !needsAcknowledgement && (
						<Button size="xs" variant="subtle" onClick={ () => post(Routes.readNotification(notification.id)) }>
							{ t("views.notifications.mark_read") }
						</Button>
					) }
				</Group>
			) }
		/>
	)
}

import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Stack } from "@/components"
import { NotificationIcon } from "@/components/Icons"
import { SegmentedControl } from "@/components/Inputs"
import { CollectionPanel, RecordFormPage } from "@/features"
import { Routes } from "@/lib"

import { NotificationRow } from "./NotificationRow"

export type NotificationsFilter = "all" | "attention"

interface NotificationsInboxProps {
	notifications: Schema.NotificationsPersisted[]
	filter: NotificationsFilter
	attentionCount: number
}

export function NotificationsInbox({ notifications, filter, attentionCount }: NotificationsInboxProps) {
	const { t } = useTranslation()
	const title = t("views.notifications.title")
	const hasUnread = notifications.some(notification => !notification.read_at && !notification.requires_acknowledgement)

	const changeFilter = (value: string) => {
		router.get(Routes.notifications(), value === "attention" ? { filter: value } : {}, { preserveState: true })
	}

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.notifications.description") }
			icon={ <NotificationIcon size={ 16 } /> }
			actions={ hasUnread && (
				<Button variant="light" onClick={ () => router.post(Routes.readAllNotifications(), {}, { preserveScroll: true }) }>
					{ t("views.notifications.mark_all_read") }
				</Button>
			) }
		>
			<Stack gap="md">
				<SegmentedControl
					value={ filter }
					onChange={ changeFilter }
					options={ [
						{ value: "all", label: t("views.notifications.filters.all") },
						{ value: "attention", label: t("views.notifications.filters.attention", { count: attentionCount }) },
					] }
				/>
				<CollectionPanel
					title={ filter === "attention" ? t("views.notifications.filters.attention", { count: attentionCount }) : title }
					count={ notifications.length }
					emptyLabel={ t("views.notifications.empty") }
				>
					{ notifications.map(notification => (
						<NotificationRow key={ notification.id } notification={ notification } />
					)) }
				</CollectionPanel>
			</Stack>
		</RecordFormPage>
	)
}

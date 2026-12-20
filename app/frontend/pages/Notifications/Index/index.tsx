import { NotificationsInbox, type NotificationsFilter } from "@/domains/Notifications/NotificationsInbox"

interface NotificationsIndexProps {
	notifications: Schema.NotificationsPersisted[]
	filter: NotificationsFilter
	attention_count: number
}

const NotificationsIndex = ({ notifications, filter, attention_count }: NotificationsIndexProps) => {
	return <NotificationsInbox notifications={ notifications } filter={ filter } attentionCount={ attention_count } />
}

export default NotificationsIndex

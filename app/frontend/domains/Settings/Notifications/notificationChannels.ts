export const NOTIFICATION_CHANNELS = ["bell", "email", "sms"] as const

export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number]

export const USER_MUTABLE_CHANNELS: readonly NotificationChannel[] = ["email", "sms"]

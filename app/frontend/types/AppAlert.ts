export type AppAlert = {
	key: string
	severity: "critical" | "warning" | "info"
	message: string
	href: string | null
}

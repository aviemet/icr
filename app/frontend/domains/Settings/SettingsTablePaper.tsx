import { Paper } from "@/components"

interface SettingsTablePaperProps {
	children: React.ReactNode
}

export function SettingsTablePaper({ children }: SettingsTablePaperProps) {
	return (
		<Paper
			withBorder
			radius="md"
			shadow="xs"
			style={ { overflow: "hidden" } }
		>
			{ children }
		</Paper>
	)
}

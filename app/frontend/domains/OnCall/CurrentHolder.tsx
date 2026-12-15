import { OnCallCurrentTile } from "./OnCallCurrentTile"

interface CurrentHolderProps {
	current: Schema.DashboardStatsOnCall | null
}

export function CurrentHolder({ current }: CurrentHolderProps) {
	return <OnCallCurrentTile current={ current } />
}

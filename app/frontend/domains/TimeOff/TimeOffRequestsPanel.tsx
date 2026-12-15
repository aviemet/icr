import { Link } from "@/components"
import { CollectionPanel } from "@/features"

import { RequestsTable } from "./RequestsTable"

export interface TimeOffRequestsPanelProps {
	title: string
	requests: Schema.TimeOffRequestsIndex[]
	emptyLabel: string
	viewAllHref: string
	viewAllLabel: string
	showEmployee?: boolean
	canApprove?: boolean
	canCancelOwn?: boolean
	currentEmployeeId?: string
	actions?: React.ReactNode
}

export function TimeOffRequestsPanel({
	title,
	requests,
	emptyLabel,
	viewAllHref,
	viewAllLabel,
	showEmployee = false,
	canApprove = false,
	canCancelOwn = false,
	currentEmployeeId,
	actions,
}: TimeOffRequestsPanelProps) {
	return (
		<CollectionPanel
			title={ title }
			count={ requests.length }
			actions={ (
				<>
					{ actions }
					<Link href={ viewAllHref } size="sm">{ viewAllLabel }</Link>
				</>
			) }
			emptyLabel={ emptyLabel }
		>
			{ requests.length > 0
				? (
					<RequestsTable
						requests={ requests }
						emptyLabel={ emptyLabel }
						showEmployee={ showEmployee }
						canApprove={ canApprove }
						canCancelOwn={ canCancelOwn }
						currentEmployeeId={ currentEmployeeId }
					/>
				)
				: null }
		</CollectionPanel>
	)
}

import { type ReactNode } from "react"

import { LinkList, LinkListItem, Text } from "@/components"
import { formatter, Routes } from "@/lib"

import * as classes from "./Board.css"

interface ShiftListItem {
	client_name: string
	client_slug?: string | null
	starts_at: string
	ends_at: string
}

interface ShiftListProps<T extends ShiftListItem> {
	shifts: T[]
	emptyLabel: string
	getKey?: (shift: T) => string
	getHref?: (shift: T) => string | undefined
	renderAction?: (shift: T) => ReactNode
}

export function ShiftList<T extends ShiftListItem>({ shifts, emptyLabel, getKey, getHref, renderAction }: ShiftListProps<T>) {
	if(shifts.length === 0) {
		return <Text size="sm" c="dimmed">{ emptyLabel }</Text>
	}

	return (
		<LinkList>
			{ shifts.map((shift) => (
				<LinkListItem
					key={ getKey ? getKey(shift) : `${shift.client_slug ?? shift.client_name}-${shift.starts_at}` }
					href={ getHref?.(shift) ?? (shift.client_slug ? Routes.scheduleClient(shift.client_slug) : undefined) }
					actions={ renderAction?.(shift) }
				>
					<span>{ shift.client_name }</span>
					<span className={ classes.listMeta }>
						{ formatter.datetime.dateShort(shift.starts_at) }
						{ ", " }
						{ formatter.datetime.timeShort(shift.starts_at) }
						{ " - " }
						{ formatter.datetime.timeShort(shift.ends_at) }
					</span>
				</LinkListItem>
			)) }
		</LinkList>
	)
}

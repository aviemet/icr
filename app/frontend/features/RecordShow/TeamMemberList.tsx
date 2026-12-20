import { LinkList } from "@/components"

export interface TeamMemberListProps {
	className?: string
	children: React.ReactNode
}

export function TeamMemberList({ className, children }: TeamMemberListProps) {
	return <LinkList className={ className }>{ children }</LinkList>
}

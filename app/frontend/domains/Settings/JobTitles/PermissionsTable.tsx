import { Badge, Group, Stack, Text, Title } from "@/components"
import { tableRows, type JobTitleFormData, type Permissions } from "@/domains/Settings/JobTitles/Form/formData"

const actionLabels: Record<keyof Permissions, string> = {
	index: "List",
	show: "View",
	create: "Create",
	update: "Edit",
	delete: "Delete",
	complete: "Complete",
	approve: "Approve",
	void: "Void",
	review: "Review",
	adjust: "Adjust",
}

const permissionActions: Array<keyof Permissions> = [
	"index",
	"show",
	"create",
	"update",
	"delete",
	"complete",
	"approve",
	"void",
	"review",
	"adjust",
]

function grantedActions(resourcePermissions: Permissions) {
	return permissionActions.filter(
		(action) => resourcePermissions[action],
	)
}

interface JobTitlePermissionsTableProps {
	permissions: JobTitleFormData["permissions"]
}

export function JobTitlePermissionsTable({ permissions }: JobTitlePermissionsTableProps) {
	return (
		<Stack gap="sm" mt="lg">
			<Title order={ 4 }>Permissions</Title>
			{ permissions.admin
				? (
					<Text size="sm">All listed actions granted.</Text>
				)
				: (
					tableRows.map((row) => {
						const actions = grantedActions(permissions[row.model])
						if(actions.length === 0) return null

						return (
							<Group key={ row.model } gap="xs" align="center">
								<Text size="sm" fw={ 600 } w={ 140 }>{ row.label }</Text>
								{ actions.map((action) => (
									<Badge key={ `${row.model}-${action}` } variant="light">
										{ actionLabels[action] }
									</Badge>
								)) }
							</Group>
						)
					})
				) }
		</Stack>
	)
}

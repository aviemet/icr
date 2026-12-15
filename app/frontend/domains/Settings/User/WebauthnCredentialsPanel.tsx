import { Box, Button, Group, Stack, Text } from "@/components"

import * as classes from "./FactorBands.css"

interface WebauthnCredentialsPanelProps {
	credentials: Array<Pick<Schema.WebauthnCredential, "id" | "nickname" | "usage">>
	emptyLabel: string
	hint: string
	removeLabel: string
	addLabel: string
	addVariant?: "filled" | "light"
	onAdd: () => void
	onRemove: (credentialId: string) => void
}

export function WebauthnCredentialsPanel({
	credentials,
	emptyLabel,
	hint,
	removeLabel,
	addLabel,
	addVariant = "filled",
	onAdd,
	onRemove,
}: WebauthnCredentialsPanelProps) {
	return (
		<Stack gap="md" className={ classes.fill }>
			{ credentials.length === 0
				? (
					<Text c="dimmed" size="sm">{ emptyLabel }</Text>
				)
				: (
					<Stack gap="sm">
						{ credentials.map(credential => (
							<Group key={ credential.id } justify="space-between" wrap="nowrap">
								<Stack gap={ 2 }>
									<Text size="sm" fw={ 500 }>{ credential.nickname }</Text>
									<Text size="sm" c="dimmed">
										{ hint }
									</Text>
								</Stack>
								<Button
									size="xs"
									variant="subtle"
									color="red"
									onClick={ () => onRemove(credential.id) }
								>
									{ removeLabel }
								</Button>
							</Group>
						)) }
					</Stack>
				) }
			<Box className={ classes.actions }>
				<Button variant={ addVariant } onClick={ onAdd }>
					{ addLabel }
				</Button>
			</Box>
		</Stack>
	)
}

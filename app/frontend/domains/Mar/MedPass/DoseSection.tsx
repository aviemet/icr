import { Badge, Group, SimpleGrid, Stack, Text, Title } from "@/components"

import { DoseCard } from "./DoseCard"
import { type MedPassPayload, type MedPassPrescription } from "./medPass"

interface DoseSectionProps {
	title: string
	emptyLabel: string
	doses: Schema.MarDosesBoard[]
	prescriptions: Map<string, MedPassPrescription>
	clientName: string
	payload: MedPassPayload
	canVoidAny: boolean
	now: Date
	tone?: "red" | "gray"
}

export function DoseSection({
	title,
	emptyLabel,
	doses,
	prescriptions,
	clientName,
	payload,
	canVoidAny,
	now,
	tone = "gray",
}: DoseSectionProps) {
	return (
		<Stack gap="xs">
			<Group gap="xs">
				<Title order={ 4 }>{ title }</Title>
				<Badge color={ doses.length > 0 ? tone : "gray" } variant="light">{ doses.length }</Badge>
			</Group>
			{ doses.length === 0
				? <Text size="sm" c="dimmed">{ emptyLabel }</Text>
				: (
					<SimpleGrid cols={ { base: 1, md: 2 } } spacing="sm">
						{ doses.map(dose => {
							const prescription = prescriptions.get(dose.prescription_id)
							if(!prescription) return null
							return (
								<DoseCard
									key={ dose.id }
									dose={ dose }
									prescription={ prescription }
									clientName={ clientName }
									payload={ payload }
									canVoidAny={ canVoidAny }
									now={ now }
								/>
							)
						}) }
					</SimpleGrid>
				) }
		</Stack>
	)
}

import { Box, Group } from "@/components"
import { FullColorInput } from "@/components/Inputs"

import { ServiceTypeEventPreview } from "./ServiceTypeEventPreview"
import * as classes from "./ServiceTypes.css"

interface ServiceTypePreviewRowProps {
	initialColor: string
}

export function ServiceTypePreviewRow({ initialColor }: ServiceTypePreviewRowProps) {
	return (
		<Group className={ classes.flagRow } justify="space-between" wrap="nowrap" align="center" gap="md" py="sm">
			<Box flex={ 1 } miw={ 0 }>
				<ServiceTypeEventPreview />
			</Box>
			<FullColorInput
				name="service_type.color"
				initialValue={ initialColor }
				restrictLightness={ false }
				wrapper={ false }
			/>
		</Group>
	)
}

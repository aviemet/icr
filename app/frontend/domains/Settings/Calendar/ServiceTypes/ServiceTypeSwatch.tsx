import { Box } from "@/components"

import * as classes from "./ServiceTypes.css"

interface ServiceTypeSwatchProps {
	serviceType: Pick<Schema.ServiceType, "color" | "border_left_color" | "bar_left_color" | "bar_right_color">
}

export function ServiceTypeSwatch({ serviceType }: ServiceTypeSwatchProps) {
	return (
		<Box
			className={ classes.colorSwatch }
			style={ {
				...(serviceType.bar_left_color ? { borderLeft: `3px solid ${ serviceType.bar_left_color }` } : {}),
				...(serviceType.bar_right_color ? { borderRight: `3px solid ${ serviceType.bar_right_color }` } : {}),
			} }
		>
			<Box
				className={ classes.swatchEvent }
				style={ {
					backgroundColor: serviceType.color,
					...(serviceType.border_left_color ? { borderLeft: `3px solid ${ serviceType.border_left_color }` } : {}),
				} }
			/>
		</Box>
	)
}

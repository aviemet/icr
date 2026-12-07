import { useTranslation } from "react-i18next"

import { useFormField } from "@/components/Form"

import { EventAdornmentPreview } from "./EventAdornmentPreview"

const FIELD_NAMES = {
	borderLeft: "service_type.border_left_color",
	barLeft: "service_type.bar_left_color",
	barRight: "service_type.bar_right_color",
}

export function ServiceTypeEventPreview() {
	const { t } = useTranslation()
	const [name] = useFormField("service_type.name")
	const [color] = useFormField("service_type.color")

	return (
		<EventAdornmentPreview
			title={ typeof name === "string" && name !== "" ? name : t("views.settings.calendar.service_types_preview_placeholder") }
			color={ typeof color === "string" && color !== "" ? color : undefined }
			fieldNames={ FIELD_NAMES }
		/>
	)
}

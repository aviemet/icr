import { useTranslation } from "react-i18next"

import { Button, Modal } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"

import { EventCategoriesTable } from "./EventCategoriesTable"
import { EventCategoryFormModalBody } from "./EventCategoryFormModalBody"

interface EventCategoriesProps {
	categories: Schema.Category[]
}

export function EventCategories({ categories }: EventCategoriesProps) {
	const { t } = useTranslation()

	return (
		<FormBand
			title={ t("views.settings.calendar.event_categories_title") }
			description={ t("views.settings.calendar.event_categories_description") }
			actions={ (
				<Modal
					title={ t("views.settings.calendar.event_categories_form_title_create") }
					trigger={ (
						<Button size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> }>
							{ t("views.settings.calendar.event_categories_add") }
						</Button>
					) }
				>
					<EventCategoryFormModalBody />
				</Modal>
			) }
		>
			<EventCategoriesTable categories={ categories } />
		</FormBand>
	)
}

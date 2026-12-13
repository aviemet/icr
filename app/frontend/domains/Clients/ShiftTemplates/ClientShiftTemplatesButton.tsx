import { useTranslation } from "react-i18next"

import { Button, Menu } from "@/components"
import { DownArrowIcon } from "@/components/Icons"

import { ApplyTemplateModal, type ApplyTemplateClient } from "./ApplyTemplateModal"

type ManageLink = {
	href: string
	label: string
}

type ClientShiftTemplatesButtonProps = {
	clients: ApplyTemplateClient[]
	initialClientSlug?: string
	manageLinks: ManageLink[]
	canApply: boolean
}

export function ClientShiftTemplatesButton({
	clients,
	initialClientSlug,
	manageLinks,
	canApply,
}: ClientShiftTemplatesButtonProps) {
	const { t } = useTranslation()

	return (
		<Button.Group>
			<ApplyTemplateModal
				clients={ clients }
				initialClientSlug={ initialClientSlug }
				canApply={ canApply }
				trigger={
					<Button variant="default">
						{ t("views.shift_templates.index.title") }
					</Button>
				}
			/>
			<Menu position="bottom-end">
				<Menu.Target>
					<Button
						variant="default"
						px="xs"
						aria-label={ t("views.shift_templates.apply.manage") }
					>
						<DownArrowIcon size={ 16 } />
					</Button>
				</Menu.Target>
				<Menu.Dropdown>
					{ manageLinks.map(link => (
						<Menu.Link key={ link.href } href={ link.href }>
							{ link.label }
						</Menu.Link>
					)) }
				</Menu.Dropdown>
			</Menu>
		</Button.Group>
	)
}

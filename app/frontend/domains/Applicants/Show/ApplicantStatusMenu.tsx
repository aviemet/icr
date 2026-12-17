import { useModals } from "@mantine/modals"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Button, Menu } from "@/components"
import { DownArrowIcon } from "@/components/Icons"
import { DeclineApplicationForm } from "@/domains/Employees/StatusChange/DeclineApplicationForm"
import { MakeOfferForm } from "@/domains/Employees/StatusChange/MakeOfferForm"
import { ProcessOfferForm } from "@/domains/Employees/StatusChange/ProcessOfferForm"
import { ReconsiderForm } from "@/domains/Employees/StatusChange/ReconsiderForm"
import { RejectOfferForm } from "@/domains/Employees/StatusChange/RejectOfferForm"
import { WithdrawApplicationForm } from "@/domains/Employees/StatusChange/WithdrawApplicationForm"

const OPEN_OFFER_STATUSES = new Set(["draft", "extended", "negotiating"])

type StatusAction =
	| "make_offer"
	| "accept_offer"
	| "reject_offer"
	| "process_offer"
	| "decline_application"
	| "withdraw_application"
	| "reconsider"

interface ApplicantStatusMenuProps {
	employee: Schema.EmployeesApplicantShow
}

function openOfferFor(employee: Schema.EmployeesApplicantShow) {
	return employee.offers.find(offer => OPEN_OFFER_STATUSES.has(offer.status)) ?? null
}

export function ApplicantStatusMenu({ employee }: ApplicantStatusMenuProps) {
	const { t } = useTranslation()
	const modals = useModals()
	const openOffer = openOfferFor(employee)
	const currentOutcome = employee.current_application_outcome

	const options = useMemo(() => {
		if(currentOutcome) {
			return [
				{ value: "reconsider" as const, label: t("views.employees.status.transitions.reconsider") },
			]
		}

		return [
			...(openOffer
				? [
					{ value: "accept_offer" as const, label: t("views.employees.status.transitions.accept_offer") },
					{ value: "reject_offer" as const, label: t("views.employees.status.transitions.reject_offer") },
					{ value: "process_offer" as const, label: t("views.employees.status.transitions.process_offer") },
				]
				: [{ value: "make_offer" as const, label: t("views.employees.status.transitions.make_offer") }]),
			{ value: "decline_application" as const, label: t("views.employees.status.transitions.decline_application") },
			{ value: "withdraw_application" as const, label: t("views.employees.status.transitions.withdraw_application") },
		]
	}, [currentOutcome, openOffer, t])

	const openAction = (action: StatusAction, title: string) => {
		let form: React.ReactNode = null
		if(action === "make_offer") {
			form = <MakeOfferForm employee={ employee } />
		} else if(action === "decline_application") {
			form = <DeclineApplicationForm employee={ employee } />
		} else if(action === "withdraw_application") {
			form = <WithdrawApplicationForm employee={ employee } />
		} else if((action === "accept_offer" || action === "process_offer") && openOffer) {
			form = <ProcessOfferForm employee={ employee } offer={ openOffer } />
		} else if(action === "reject_offer") {
			form = <RejectOfferForm employee={ employee } />
		} else if(action === "reconsider") {
			form = <ReconsiderForm employee={ employee } />
		}

		if(!form) return

		modals.openModal({
			title,
			children: form,
		})
	}

	return (
		<Menu position="bottom-end">
			<Menu.Target>
				<Button variant="light" size="sm" rightSection={ <DownArrowIcon size={ 14 } /> }>
					{ t("views.employees.show.change_status") }
				</Button>
			</Menu.Target>
			<Menu.Dropdown>
				{ options.map(option => (
					<Menu.Item
						key={ option.value }
						onClick={ () => openAction(option.value, option.label) }
					>
						{ option.label }
					</Menu.Item>
				)) }
			</Menu.Dropdown>
		</Menu>
	)
}

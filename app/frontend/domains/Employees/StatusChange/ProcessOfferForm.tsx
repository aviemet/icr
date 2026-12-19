import { useTranslation } from "react-i18next"

import { Grid, Group, Stack, Text } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { TextInput } from "@/components/Inputs"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import { Routes } from "@/lib"

export interface ProcessOfferFormProps {
	employee: EmployeeShowRecord
	offer: Schema.EmployeeOffersPersisted
}

export function ProcessOfferForm({ employee, offer }: ProcessOfferFormProps) {
	const { t } = useTranslation()
	const jobTitleName = String(offer.job_title?.name ?? "-")
	const needsLogin = !employee.person?.user_id
	const contact = employee.person?.contact
	const defaultLoginEmail =
		contact?.emails?.find(email => email.id === contact.primary_email_id)?.email
		?? contact?.emails?.[0]?.email
		?? ""

	return (
		<Grid>
			<Grid.Col span={ { xxs: 12 } }>
				<Text size="sm">
					{ jobTitleName }
				</Text>
				{ offer.proposed_start_on && (
					<Text size="sm" c="dimmed" mt={ 4 }>
						{ t("views.employees.status.process_offer.effective") }:{ " " }
						<DateTimeFormatter format="dateShort">{ offer.proposed_start_on }</DateTimeFormatter>
					</Text>
				) }
			</Grid.Col>

			<Grid.Col span={ { xxs: 12 } }>
				<Stack gap="sm">
					<Form
						action={ Routes.employeeOffer(employee.slug, offer.id) }
						method="put"
						initialData={ needsLogin
							? {
								offer: { status: "accepted" },
								login: { login_email: defaultLoginEmail },
							}
							: {
								offer: { status: "accepted" },
							} }
					>
						<Stack gap="sm">
							{ needsLogin && (
								<TextInput
									name="login.login_email"
									type="email"
									label={ t("views.common.person.login_email") }
								/>
							) }
							<Group gap="sm">
								<Submit>{ t("views.employees.status.process_offer.accept") }</Submit>
							</Group>
						</Stack>
					</Form>

					<Form
						action={ Routes.employeeOffer(employee.slug, offer.id) }
						method="put"
						initialData={ {
							offer: { status: "withdrawn" },
						} }
					>
						<Submit color="gray">{ t("views.employees.status.process_offer.withdraw") }</Submit>
					</Form>
				</Stack>
			</Grid.Col>
		</Grid>
	)
}

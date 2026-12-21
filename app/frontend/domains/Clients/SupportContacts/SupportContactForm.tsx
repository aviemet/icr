import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Box, Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { PersonIcon, UserGroupIcon } from "@/components/Icons"
import { Checkbox, NumberInput, Select, Textarea, TextInput } from "@/components/Inputs"
import { pageChrome } from "@/components/PageChrome"
import { FormBand, FormBandStack, PersonNameFields } from "@/features"
import { type HTTPVerb } from "@/lib"

export type SupportContactFormRecord = Schema.ClientSupportContactsFormData | Schema.ClientSupportContactsPersisted

export interface SupportContactFormProps {
	to: string
	method?: HTTPVerb
	supportContact: SupportContactFormRecord
	relationshipValues: string[]
}

export function SupportContactForm({ to, method = "post", supportContact, relationshipValues }: SupportContactFormProps) {
	const { t } = useTranslation()
	const isCreate = !supportContact.id
	const relationshipOptions = relationshipValues.map(value => ({
		value,
		label: t(`views.common.person_contact.relationships.${value}`),
	}))

	return (
		<Form
			action={ to }
			method={ method }
			initialData={ {
				support_contact: {
					...supportContact,
					notes: supportContact.notes ?? "",
				},
				phone: { number: "" },
			} }
		>
			<FormBandStack>
				<FormBand
					title={ t("views.clients.support_contacts.form.person") }
					description={ t("views.clients.support_contacts.form.person_description") }
					icon={ <PersonIcon size={ 16 } /> }
				>
					<Grid>
						<PersonNameFields prefix="support_contact.person" includeNickName required span={ { xxs: 12, sm: 6, md: 3 } } />
						{ isCreate && (
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<TextInput
									name="phone.number"
									label={ t("views.clients.support_contacts.form.phone") }
								/>
							</Grid.Col>
						) }
					</Grid>
				</FormBand>
				<FormBand
					title={ t("views.clients.support_contacts.form.relationship_details") }
					description={ t("views.clients.support_contacts.form.relationship_details_description") }
					icon={ <UserGroupIcon size={ 16 } /> }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Select
								name="support_contact.relationship"
								label={ t("views.common.person_contact.relationship") }
								options={ relationshipOptions }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<NumberInput
								name="support_contact.priority"
								label={ t("views.common.person_contact.priority") }
								min={ 1 }
							/>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Checkbox
								name="support_contact.is_emergency"
								label={ t("views.common.person_contact.emergency_contact") }
							/>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Textarea
								name="support_contact.notes"
								label={ t("views.common.person_contact.notes") }
								minRows={ 3 }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
				<Box className={ clsx(pageChrome.tintedSurface) }>
					<Group justify="flex-end">
						<Submit>
							{ isCreate
								? t("views.clients.support_contacts.form.create")
								: t("views.clients.support_contacts.form.update") }
						</Submit>
					</Group>
				</Box>
			</FormBandStack>
		</Form>
	)
}

import { router } from "@inertiajs/react"
import { Select, Switch, TextInput, Textarea } from "@mantine/core"
import clsx from "clsx"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Box, Button, Grid, Group, Link, Paper, Stack, Text } from "@/components"
import { PlusIcon, TrashIcon } from "@/components/Icons"
import { pageChrome } from "@/components/PageChrome"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

interface ObjectiveDraft {
	id?: string
	title: string
	category: string
	description: string
	position: number
	_destroy?: boolean
}

interface IspTemplateFormProps {
	ispTemplate?: Schema.IspTemplatesIndex
	cancelRoute?: string
}

const CADENCE_OPTIONS = [
	{ value: "quarterly", label: "Quarterly" },
	{ value: "semi_annual", label: "Semi-Annual" },
	{ value: "annual", label: "Annual" },
]

export function IspTemplateForm({
	ispTemplate,
	cancelRoute = Routes.settingsIspTemplates(),
}: IspTemplateFormProps) {
	const { t } = useTranslation()
	const [name, setName] = useState(ispTemplate?.name ?? "")
	const [description, setDescription] = useState(ispTemplate?.description ?? "")
	const [reviewCadence, setReviewCadence] = useState<string>(ispTemplate?.review_cadence ?? "quarterly")
	const [active, setActive] = useState(ispTemplate?.active ?? true)
	const [objectives, setObjectives] = useState<ObjectiveDraft[]>(
		ispTemplate?.isp_template_objectives.map((objective, index) => ({
			id: objective.id,
			title: objective.title,
			category: objective.category ?? "",
			description: objective.description ?? "",
			position: objective.position ?? index,
		})) ?? [],
	)
	const [submitting, setSubmitting] = useState(false)

	const visibleObjectives = objectives.filter(objective => !objective._destroy)

	const addObjective = () => {
		setObjectives(current => [
			...current,
			{ title: "", category: "", description: "", position: current.length },
		])
	}

	const updateObjective = (index: number, patch: Partial<ObjectiveDraft>) => {
		setObjectives(current => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)))
	}

	const removeObjective = (index: number) => {
		setObjectives(current => current.flatMap((item, itemIndex) => {
			if(itemIndex !== index) return [item]
			if(item.id) return [{ ...item, _destroy: true }]
			return []
		}))
	}

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault()
		setSubmitting(true)

		const payload = {
			isp_template: {
				name,
				description,
				review_cadence: reviewCadence,
				active,
				isp_template_objectives_attributes: objectives.map((objective, index) => ({
					id: objective.id,
					title: objective.title,
					category: objective.category,
					description: objective.description,
					position: index,
					_destroy: objective._destroy ? "1" : "0",
				})),
			},
		}

		const options = {
			onFinish: () => setSubmitting(false),
		}

		if(ispTemplate) {
			router.patch(Routes.settingsIspTemplate(ispTemplate.slug), payload, options)
		} else {
			router.post(Routes.settingsIspTemplates(), payload, options)
		}
	}

	return (
		<form onSubmit={ handleSubmit }>
			<FormBandStack>
				<FormBand title={ ispTemplate ? t("views.settings.isp_templates.form_title_edit") : t("views.settings.isp_templates.form_title_create") }>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TextInput
								label={ t("views.settings.isp_templates.name") }
								value={ name }
								onChange={ event => setName(event.currentTarget.value) }
								required
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Select
								label={ t("views.settings.isp_templates.review_cadence") }
								data={ CADENCE_OPTIONS }
								value={ reviewCadence }
								onChange={ value => setReviewCadence(value ?? "quarterly") }
								allowDeselect={ false }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Switch
								label={ t("views.settings.isp_templates.active") }
								checked={ active }
								onChange={ event => setActive(event.currentTarget.checked) }
							/>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Textarea
								label={ t("views.settings.isp_templates.description_label") }
								value={ description }
								onChange={ event => setDescription(event.currentTarget.value) }
								minRows={ 2 }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.isp_templates.objectives_heading") }
					actions={ (
						<Button type="button" size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> } onClick={ addObjective }>
							{ t("views.settings.isp_templates.add_objective") }
						</Button>
					) }
				>
					<Stack gap="sm">
						{ visibleObjectives.length === 0 && (
							<Text size="sm" c="dimmed">
								{ t("views.settings.isp_templates.no_objectives") }
							</Text>
						) }
						{ objectives.map((objective, index) => {
							if(objective._destroy) return null
							return (
								<Paper key={ objective.id ?? `draft-${index}` } withBorder p="sm" radius="sm">
									<Stack gap="xs">
										<Group justify="space-between" align="flex-start">
											<Text size="xs" fw={ 600 } c="dimmed">
												{ t("views.settings.isp_templates.objective_item", { number: index + 1 }) }
											</Text>
											<ActionIcon
												size="sm"
												variant="subtle"
												color="red"
												aria-label={ t("views.common.remove") }
												onClick={ () => removeObjective(index) }
											>
												<TrashIcon size={ 14 } />
											</ActionIcon>
										</Group>
										<Grid>
											<Grid.Col span={ { xs: 12, sm: 8 } }>
												<TextInput
													label={ t("views.settings.isp_templates.objective_title") }
													value={ objective.title }
													onChange={ event => updateObjective(index, { title: event.currentTarget.value }) }
													required
												/>
											</Grid.Col>
											<Grid.Col span={ { xs: 12, sm: 4 } }>
												<TextInput
													label={ t("views.settings.isp_templates.objective_category") }
													value={ objective.category }
													onChange={ event => updateObjective(index, { category: event.currentTarget.value }) }
												/>
											</Grid.Col>
											<Grid.Col span={ 12 }>
												<Textarea
													label={ t("views.settings.isp_templates.objective_description") }
													value={ objective.description }
													onChange={ event => updateObjective(index, { description: event.currentTarget.value }) }
													minRows={ 2 }
												/>
											</Grid.Col>
										</Grid>
									</Stack>
								</Paper>
							)
						}) }
					</Stack>
				</FormBand>

				<Box className={ clsx(pageChrome.tintedSurface) }>
					<Group justify="flex-end">
						<Button component={ Link } href={ cancelRoute } variant="default">
							{ t("views.common.cancel") }
						</Button>
						<Button type="submit" loading={ submitting }>
							{ ispTemplate ? t("views.common.save") : t("views.settings.isp_templates.create") }
						</Button>
					</Group>
				</Box>
			</FormBandStack>
		</form>
	)
}

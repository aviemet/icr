import { router } from "@inertiajs/react"
import { Select, TextInput, Textarea } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Button, Divider, Grid, Group, Paper, Stack, Text } from "@/components"
import { PlusIcon, TrashIcon } from "@/components/Icons"
import { DateInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface ObjectiveDraft {
	id?: string
	title: string
	category: string
	status: string
	target_date: string
	description: string
	progress_notes: string
	position: number
	_destroy?: boolean
}

interface ReviewDraft {
	id?: string
	reviewed_on: string
	quarter_label: string
	status: string
	next_review_on: string
	summary: string
	attendees: string
	_destroy?: boolean
}

interface IspFormProps {
	clientSlug: string
	isp?: Schema.ClientIspsPersisted
	templateOptions: Schema.IspTemplatesOptions[]
	onClose: () => void
}

const STATUS_OPTIONS = [
	{ value: "draft", label: "Draft" },
	{ value: "active", label: "Active" },
	{ value: "archived", label: "Archived" },
]

const CADENCE_OPTIONS = [
	{ value: "quarterly", label: "Quarterly" },
	{ value: "semi_annual", label: "Semi-Annual" },
	{ value: "annual", label: "Annual" },
]

const OBJECTIVE_STATUS_OPTIONS = [
	{ value: "not_started", label: "Not Started" },
	{ value: "in_progress", label: "In Progress" },
	{ value: "achieved", label: "Achieved" },
	{ value: "discontinued", label: "Discontinued" },
]

const REVIEW_STATUS_OPTIONS = [
	{ value: "scheduled", label: "Scheduled" },
	{ value: "completed", label: "Completed" },
]

const toDateString = (value: unknown): string => {
	if(typeof value === "string") return value
	if(value instanceof Date) return value.toISOString().slice(0, 10)
	return ""
}

export function IspForm({ clientSlug, isp, templateOptions, onClose }: IspFormProps) {
	const { t } = useTranslation()
	const [templateId, setTemplateId] = useState<string | null>(isp?.isp_template_id ?? null)
	const [title, setTitle] = useState(isp?.title ?? "")
	const [status, setStatus] = useState<string>(isp?.status ?? "active")
	const [startsOn, setStartsOn] = useState(toDateString(isp?.starts_on))
	const [endsOn, setEndsOn] = useState(toDateString(isp?.ends_on))
	const [reviewCadence, setReviewCadence] = useState<string>(isp?.review_cadence ?? "quarterly")
	const [nextReviewOn, setNextReviewOn] = useState(toDateString(isp?.next_review_on))
	const [personCenteredSummary, setPersonCenteredSummary] = useState(isp?.person_centered_summary ?? "")
	const [strengthsAndPreferences, setStrengthsAndPreferences] = useState(isp?.strengths_and_preferences ?? "")
	const [notes, setNotes] = useState(isp?.notes ?? "")
	const [objectives, setObjectives] = useState<ObjectiveDraft[]>(
		isp?.objectives.map((objective, index) => ({
			id: objective.id,
			title: objective.title,
			category: objective.category ?? "",
			status: objective.status,
			target_date: toDateString(objective.target_date),
			description: objective.description ?? "",
			progress_notes: objective.progress_notes ?? "",
			position: objective.position ?? index,
		})) ?? [],
	)
	const [reviews, setReviews] = useState<ReviewDraft[]>(
		isp?.reviews.map(review => ({
			id: review.id,
			reviewed_on: toDateString(review.reviewed_on),
			quarter_label: review.quarter_label ?? "",
			status: review.status,
			next_review_on: toDateString(review.next_review_on),
			summary: review.summary ?? "",
			attendees: review.attendees ?? "",
		})) ?? [],
	)
	const [submitting, setSubmitting] = useState(false)

	const handleTemplateChange = (selectedId: string | null) => {
		setTemplateId(selectedId)
		if(!selectedId || isp) return

		const template = templateOptions.find(option => option.id === selectedId)
		if(!template) return

		if(!title) setTitle(template.name)
		setReviewCadence(template.review_cadence)
		if(objectives.length === 0) {
			setObjectives(
				template.isp_template_objectives.map((objective, index) => ({
					title: objective.title,
					category: objective.category ?? "",
					status: "not_started",
					target_date: "",
					description: objective.description ?? "",
					progress_notes: "",
					position: objective.position ?? index,
				})),
			)
		}
	}

	const addObjective = () => {
		setObjectives(current => [
			...current,
			{
				title: "",
				category: "",
				status: "not_started",
				target_date: "",
				description: "",
				progress_notes: "",
				position: current.length,
			},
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

	const addReview = () => {
		const today = new Date().toISOString().slice(0, 10)
		setReviews(current => [
			...current,
			{
				reviewed_on: today,
				quarter_label: "",
				status: "completed",
				next_review_on: "",
				summary: "",
				attendees: "",
			},
		])
	}

	const updateReview = (index: number, patch: Partial<ReviewDraft>) => {
		setReviews(current => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)))
	}

	const removeReview = (index: number) => {
		setReviews(current => current.flatMap((item, itemIndex) => {
			if(itemIndex !== index) return [item]
			if(item.id) return [{ ...item, _destroy: true }]
			return []
		}))
	}

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault()
		setSubmitting(true)

		const payload = {
			isp: {
				isp_template_id: templateId,
				title,
				status,
				starts_on: startsOn || null,
				ends_on: endsOn || null,
				review_cadence: reviewCadence,
				next_review_on: nextReviewOn || null,
				person_centered_summary: personCenteredSummary,
				strengths_and_preferences: strengthsAndPreferences,
				notes,
				objectives_attributes: objectives.map((objective, index) => ({
					id: objective.id,
					title: objective.title,
					category: objective.category,
					status: objective.status,
					target_date: objective.target_date || null,
					description: objective.description,
					progress_notes: objective.progress_notes,
					position: index,
					_destroy: objective._destroy ? "1" : "0",
				})),
				reviews_attributes: reviews.map(review => ({
					id: review.id,
					reviewed_on: review.reviewed_on,
					quarter_label: review.quarter_label,
					status: review.status,
					next_review_on: review.next_review_on || null,
					summary: review.summary,
					attendees: review.attendees,
					_destroy: review._destroy ? "1" : "0",
				})),
			},
		}

		const options = {
			preserveScroll: true,
			onFinish: () => setSubmitting(false),
			onSuccess: () => onClose(),
		}

		if(isp) {
			router.patch(Routes.clientIsp(clientSlug, isp.id), payload, options)
		} else {
			router.post(Routes.clientIsps(clientSlug), payload, options)
		}
	}

	return (
		<form onSubmit={ handleSubmit }>
			<Stack gap="md">
				<Grid>
					{ !isp && templateOptions.length > 0 && (
						<Grid.Col span={ { xs: 12, sm: 6 } }>
							<Select
								label={ t("views.clients.show.isp.template") }
								placeholder={ t("views.clients.show.isp.template_placeholder") }
								data={ templateOptions.map(option => ({ value: option.id, label: option.name })) }
								value={ templateId }
								onChange={ handleTemplateChange }
								clearable
							/>
						</Grid.Col>
					) }
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<TextInput
							label={ t("views.clients.show.isp.plan_title") }
							value={ title }
							onChange={ event => setTitle(event.currentTarget.value) }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<Select
							label={ t("views.clients.show.isp.status") }
							data={ STATUS_OPTIONS }
							value={ status }
							onChange={ value => setStatus(value ?? "active") }
							allowDeselect={ false }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<Select
							label={ t("views.clients.show.isp.review_cadence") }
							data={ CADENCE_OPTIONS }
							value={ reviewCadence }
							onChange={ value => setReviewCadence(value ?? "quarterly") }
							allowDeselect={ false }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<DateInput
							label={ t("views.clients.show.isp.next_review_on") }
							value={ nextReviewOn || null }
							onChange={ value => setNextReviewOn(toDateString(value)) }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<DateInput
							label={ t("views.clients.show.isp.starts_on") }
							value={ startsOn || null }
							onChange={ value => setStartsOn(toDateString(value)) }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<DateInput
							label={ t("views.clients.show.isp.ends_on") }
							value={ endsOn || null }
							onChange={ value => setEndsOn(toDateString(value)) }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.isp.person_centered_summary") }
							value={ personCenteredSummary }
							onChange={ event => setPersonCenteredSummary(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.isp.strengths_and_preferences") }
							value={ strengthsAndPreferences }
							onChange={ event => setStrengthsAndPreferences(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.isp.notes") }
							value={ notes }
							onChange={ event => setNotes(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
				</Grid>

				<Divider label={ t("views.clients.show.isp.objectives_heading") } labelPosition="left" />

				<Stack gap="sm">
					{ objectives.map((objective, index) => {
						if(objective._destroy) return null
						return (
							<Paper key={ objective.id ?? `objective-${index}` } withBorder p="sm" radius="sm">
								<Stack gap="xs">
									<Group justify="space-between">
										<Text size="xs" fw={ 600 } c="dimmed">
											{ t("views.clients.show.isp.objective_item", { number: index + 1 }) }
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
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<TextInput
												label={ t("views.clients.show.isp.objective_title") }
												value={ objective.title }
												onChange={ event => updateObjective(index, { title: event.currentTarget.value }) }
												required
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 3 } }>
											<TextInput
												label={ t("views.clients.show.isp.objective_category") }
												value={ objective.category }
												onChange={ event => updateObjective(index, { category: event.currentTarget.value }) }
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 3 } }>
											<Select
												label={ t("views.clients.show.isp.objective_status") }
												data={ OBJECTIVE_STATUS_OPTIONS }
												value={ objective.status }
												onChange={ value => updateObjective(index, { status: value ?? "not_started" }) }
												allowDeselect={ false }
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 4 } }>
											<DateInput
												label={ t("views.clients.show.isp.target_date") }
												value={ objective.target_date || null }
												onChange={ value => updateObjective(index, { target_date: toDateString(value) }) }
												clearable
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 8 } }>
											<Textarea
												label={ t("views.clients.show.isp.objective_description") }
												value={ objective.description }
												onChange={ event => updateObjective(index, { description: event.currentTarget.value }) }
												minRows={ 2 }
											/>
										</Grid.Col>
										<Grid.Col span={ 12 }>
											<Textarea
												label={ t("views.clients.show.isp.progress_notes") }
												value={ objective.progress_notes }
												onChange={ event => updateObjective(index, { progress_notes: event.currentTarget.value }) }
												minRows={ 2 }
											/>
										</Grid.Col>
									</Grid>
								</Stack>
							</Paper>
						)
					}) }
					<Group>
						<Button type="button" size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> } onClick={ addObjective }>
							{ t("views.clients.show.isp.add_objective") }
						</Button>
					</Group>
				</Stack>

				<Divider label={ t("views.clients.show.isp.reviews_heading") } labelPosition="left" />

				<Stack gap="sm">
					{ reviews.map((review, index) => {
						if(review._destroy) return null
						return (
							<Paper key={ review.id ?? `review-${index}` } withBorder p="sm" radius="sm">
								<Stack gap="xs">
									<Group justify="space-between">
										<Text size="xs" fw={ 600 } c="dimmed">
											{ t("views.clients.show.isp.review_item", { number: index + 1 }) }
										</Text>
										<ActionIcon
											size="sm"
											variant="subtle"
											color="red"
											aria-label={ t("views.common.remove") }
											onClick={ () => removeReview(index) }
										>
											<TrashIcon size={ 14 } />
										</ActionIcon>
									</Group>
									<Grid>
										<Grid.Col span={ { xs: 12, sm: 3 } }>
											<DateInput
												label={ t("views.clients.show.isp.reviewed_on") }
												value={ review.reviewed_on || null }
												onChange={ value => updateReview(index, { reviewed_on: toDateString(value) }) }
												required
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 3 } }>
											<TextInput
												label={ t("views.clients.show.isp.quarter_label") }
												placeholder="Q1 2026"
												value={ review.quarter_label }
												onChange={ event => updateReview(index, { quarter_label: event.currentTarget.value }) }
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 3 } }>
											<Select
												label={ t("views.clients.show.isp.review_status") }
												data={ REVIEW_STATUS_OPTIONS }
												value={ review.status }
												onChange={ value => updateReview(index, { status: value ?? "completed" }) }
												allowDeselect={ false }
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 3 } }>
											<DateInput
												label={ t("views.clients.show.isp.next_review_on") }
												value={ review.next_review_on || null }
												onChange={ value => updateReview(index, { next_review_on: toDateString(value) }) }
												clearable
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<TextInput
												label={ t("views.clients.show.isp.attendees") }
												value={ review.attendees }
												onChange={ event => updateReview(index, { attendees: event.currentTarget.value }) }
											/>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<Textarea
												label={ t("views.clients.show.isp.review_summary") }
												value={ review.summary }
												onChange={ event => updateReview(index, { summary: event.currentTarget.value }) }
												minRows={ 2 }
											/>
										</Grid.Col>
									</Grid>
								</Stack>
							</Paper>
						)
					}) }
					<Group>
						<Button type="button" size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> } onClick={ addReview }>
							{ t("views.clients.show.isp.add_review") }
						</Button>
					</Group>
				</Stack>

				<Group justify="flex-end">
					<Button type="button" variant="default" onClick={ onClose }>
						{ t("views.common.cancel") }
					</Button>
					<Button type="submit" loading={ submitting }>
						{ isp ? t("views.common.save") : t("views.clients.show.isp.create") }
					</Button>
				</Group>
			</Stack>
		</form>
	)
}

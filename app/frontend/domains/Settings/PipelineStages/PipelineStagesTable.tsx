import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Button,
	DataTable,
	Group,
	Modal,
	Stack,
	Text,
	type TableColumn,
} from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { Switch } from "@/components/Inputs"
import { Routes } from "@/lib"

import { PipelineStageFormModalBody } from "./PipelineStageFormModalBody"

interface PipelineStagesTableProps {
	pipelineStages: Schema.EmployeePipelineStagesIndex[]
}

export function PipelineStagesTable({ pipelineStages }: PipelineStagesTableProps) {
	const { t } = useTranslation()

	const patchStage = (slug: string, pipeline_stage: Partial<Pick<Schema.EmployeePipelineStagesIndex, "active">>) => {
		router.patch(Routes.settingsPipelineStage(slug), { pipeline_stage }, { preserveScroll: true })
	}

	const columns: TableColumn<Schema.EmployeePipelineStagesIndex>[] = [
		{
			accessor: "name",
			title: t("views.settings.pipeline_stages.column_name"),
			render: (stage) => (
				<Stack gap={ 2 }>
					<Group gap="sm">
						<Text fw={ 500 } c={ stage.active ? undefined : "dimmed" }>{ stage.name }</Text>
						{ stage.system && (
							<Badge size="sm" variant="light" color="gray">
								{ t("views.settings.pipeline_stages.system_badge") }
							</Badge>
						) }
						{ !stage.active && (
							<Badge size="sm" variant="outline" color="gray">
								{ t("views.settings.pipeline_stages.inactive_badge") }
							</Badge>
						) }
					</Group>
				</Stack>
			),
		},
		{
			accessor: "position",
			title: t("views.settings.pipeline_stages.column_position"),
		},
		{
			accessor: "active",
			title: t("views.settings.pipeline_stages.column_active"),
			render: (stage) => (
				<Switch
					aria-label={ t("views.settings.pipeline_stages.active_aria", { name: stage.name }) }
					checked={ stage.active }
					onChange={ (event) => stage.slug && patchStage(stage.slug, { active: event.currentTarget.checked }) }
				/>
			),
		},
		{
			accessor: "actions",
			title: t("views.settings.pipeline_stages.column_actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: (stage) => {
				const slug = stage.slug
				if(!slug) return null

				if(!stage.active) {
					return (
						<Group gap="xs" justify="center" wrap="nowrap">
							<Button size="xs" variant="subtle" onClick={ () => patchStage(slug, { active: true }) }>
								{ t("views.settings.pipeline_stages.restore") }
							</Button>
						</Group>
					)
				}

				return (
					<Group gap="xs" justify="center" wrap="nowrap">
						<Modal
							title={ t("views.settings.pipeline_stages.form_title_edit") }
							trigger={ <EditButton label={ stage.name } /> }
						>
							<PipelineStageFormModalBody pipelineStage={ stage } />
						</Modal>
						{ !stage.system && (
							<DeleteButton
								label={ stage.name }
								onDelete={ () => router.delete(Routes.settingsPipelineStage(slug), { preserveScroll: true }) }
							/>
						) }
					</Group>
				)
			},
		},
	]

	return <DataTable columns={ columns } records={ pipelineStages } />
}

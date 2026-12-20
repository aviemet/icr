import aOrAn from "indefinite"
import { useTranslation } from "react-i18next"

import { Box, Grid, Paper, Table, Text, Title } from "@/components"
import { useFormField } from "@/components/Form"
import { Switch } from "@/components/Inputs"
import { pageChrome } from "@/components/PageChrome"

import { ColumnToggle } from "./ColumnToggle"
import { tableRows } from "./formData"
import * as classes from "./PermissionsSection.css"
import { SwitchRow } from "./SwitchRow"

export function PermissionsSection() {
	const { t } = useTranslation()
	const [jobTitleName] = useFormField("job_title.name")
	const name = String(jobTitleName ?? "")

	return (
		<>
			<Grid.Col>
				<Title order={ 3 }>{ t("views.settings.job_titles.permissions.title") }</Title>
				<Text className={ classes.intro }>
					{ t("views.settings.job_titles.permissions.intro", {
						article: aOrAn(name, { articleOnly: true }),
						name,
					}) }
				</Text>
			</Grid.Col>

			<Grid.Col>
				<Paper
					withBorder
					radius="md"
					className={ pageChrome.panelFill }
				>
					<Table
						data={ tableRows }
						wrapper={ false }
						className={ classes.table }
						horizontalSpacing="md"
						verticalSpacing="sm"
						withRowBorders
					>
						<Table.Head>
							<Table.Row>
								<Table.HeadCell>
									<span className={ classes.columnHeader }>
										{ t("views.settings.job_titles.permissions.all") }
									</span>
								</Table.HeadCell>

								<Table.HeadCell>
									{ t("views.settings.job_titles.permissions.record_type") }
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="index" label={ t("views.settings.job_titles.permissions.list") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="show" label={ t("views.settings.job_titles.permissions.view") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="create" label={ t("views.common.actions.create") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="update" label={ t("views.common.actions.edit") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="delete" label={ t("views.common.actions.delete") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="complete" label={ t("views.settings.job_titles.permissions.complete") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="approve" label={ t("views.settings.job_titles.permissions.approve") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="void" label={ t("views.settings.job_titles.permissions.void") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="review" label={ t("views.settings.job_titles.permissions.review") } />
								</Table.HeadCell>

								<Table.HeadCell>
									<ColumnToggle permission="adjust" label={ t("views.settings.job_titles.permissions.adjust") } />
								</Table.HeadCell>
							</Table.Row>
						</Table.Head>

						<Table.Body>
							<Table.RowIterator>
								{ (row: (typeof tableRows)[number]) => (
									<SwitchRow key={ row.model } { ...row } />
								) }
							</Table.RowIterator>
						</Table.Body>
					</Table>

					<Box className={ classes.adminOption }>
						<Switch
							size="xs"
							name="permissions.admin"
							label={ t("views.settings.job_titles.permissions.grant_all") }
						/>
					</Box>
				</Paper>
			</Grid.Col>
		</>
	)
}

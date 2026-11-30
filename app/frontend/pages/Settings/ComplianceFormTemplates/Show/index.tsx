import { Box, Stack, Text, Title } from "@/components"
import { ComplianceFormTemplateForm } from "@/domains/Settings/ComplianceFormTemplates/Form"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { DefinitionItem, DefinitionList } from "@/features"
import { withLayout } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface ComplianceFormTemplateShowProps {
	form_template: Schema.ComplianceFormTemplatesShow
}

const ComplianceFormTemplateShow = ({ form_template }: ComplianceFormTemplateShowProps) => {
	const { can } = usePermissions()
	const canUpdate = can("compliance/form_templates", "update")

	return (
		<Box>
			<SettingsPageHeader
				title={ form_template.name }
				description={ form_template.description || "Compliance form template" }
			/>
			<Stack gap="lg">
				{ canUpdate && (
					<ComplianceFormTemplateForm formTemplate={ form_template } />
				) }

				{ form_template.form_sections.map(section => (
					<Stack key={ section.id } gap="xs">
						<Title order={ 4 }>{ section.name }</Title>
						{ section.show_when && (
							<Text size="sm" c="dimmed">{ `Shown when: ${section.show_when}` }</Text>
						) }
						<DefinitionList>
							{ section.form_items.map(item => (
								<DefinitionItem
									key={ item.id }
									label={ `${item.kind}: ${item.label}` }
									value={ item.required ? "Required" : "Optional" }
									fullWidth
								/>
							)) }
						</DefinitionList>
					</Stack>
				)) }
			</Stack>
		</Box>
	)
}

export default withLayout(ComplianceFormTemplateShow, "settings")

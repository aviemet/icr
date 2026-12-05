import { useTranslation } from "react-i18next"

import { Group, Link, Page, Section, Stack, Text, Title } from "@/components"
import { MetricLine, MetricTile } from "@/features"
import { Routes } from "@/lib"

interface ShowVendorProps {
	vendor: Schema.VendorsShow
}

const ShowVendor = ({ vendor }: ShowVendorProps) => {
	const { t } = useTranslation()
	const title = vendor.name || t("views.vendors.show.title")

	return (
		<Page
			title={ title }
			breadcrumbs={ [
				{ title: t("views.vendors.index.title"), href: Routes.vendors() },
				{ title },
			] }
		>
			<Stack gap="lg">
				<Section>
					<Group justify="space-between" align="center">
						<Title order={ 2 }>{ title }</Title>
						<Link as="button" href={ Routes.editVendor(vendor.slug) } buttonProps={ { variant: "light" } }>
							{ t("views.common.actions.edit") }
						</Link>
					</Group>
					<MetricTile title={ t("views.vendors.show.details") }>
						<MetricLine label={ t("views.vendors.form.name") } value={ vendor.name } />
						<MetricLine
							label={ t("views.vendors.form.notes") }
							value={ vendor.notes ? <Text style={ { whiteSpace: "pre-wrap" } }>{ vendor.notes }</Text> : "-" }
						/>
					</MetricTile>
				</Section>
			</Stack>
		</Page>
	)
}

export default ShowVendor

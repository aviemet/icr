import { useTranslation } from "react-i18next"

import { Container, Page, Title } from "@/components"

const Home = () => {
	const { t } = useTranslation()
	const title = t("views.home.title")

	return (
		<Page title={ title }>
			<Container>
				<Title>{ title }</Title>
			</Container>
		</Page>
	)
}

export default Home

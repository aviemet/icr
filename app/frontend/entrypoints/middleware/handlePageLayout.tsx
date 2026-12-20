import {
	LAYOUTS,
	AuthLayout,
	PublicLayout,
	AppLayout,
	OperationsLayout,
	SettingsLayout,
	LayoutProps,
} from "@/layouts"

import { type PagesObject } from "../application"

const LAYOUT_COMPONENTS: Record<keyof typeof LAYOUTS, ({ children }: LayoutProps) => React.JSX.Element> = {
	"auth": AuthLayout,
	"app": AppLayout,
	"operations": OperationsLayout,
	"settings": SettingsLayout,
	"public": PublicLayout,
} as const

export function handlePageLayout(page: PagesObject) {
	const DefaultLayout = LAYOUT_COMPONENTS[page.default.defaultLayout as keyof typeof LAYOUTS] || AppLayout
	page.default.layout ||= (children: React.ReactNode) => <DefaultLayout>{ children }</DefaultLayout>

	return page.default
}

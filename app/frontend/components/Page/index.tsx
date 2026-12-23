import { Head } from "@inertiajs/react"
import clsx from "clsx"
import { useContext } from "react"

import { Box } from "@/components"
import { Breadcrumbs, type Breadcrumb } from "@/components/Breadcrumbs"
import { pageChrome } from "@/components/PageChrome"

import { SectionShellContext } from "./SectionShellContext"

export type PageWidth = "content" | "index" | "full"

const pageWidthClass: Record<PageWidth, string> = {
	content: pageChrome.pageShell,
	index: pageChrome.pageShellIndex,
	full: pageChrome.pageShellFull,
}

export interface PageProps {
	children?: React.ReactNode
	title?: string
	meta?: React.ReactNode
	breadcrumbs?: Breadcrumb[]
	width?: PageWidth
}

export function Page({ children, title, meta, breadcrumbs, width = "content" }: PageProps) {
	const insideSectionShell = useContext(SectionShellContext)

	return (
		<Box className={ clsx(insideSectionShell ? pageChrome.pageShellFull : pageWidthClass[width]) }>
			{ title && <Head title={ title }>
				{ meta && meta }
			</Head> }
			{ breadcrumbs && <Breadcrumbs crumbs={ breadcrumbs } /> }
			{ children }
		</Box>
	)
}

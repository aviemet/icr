import clsx from "clsx"
import React, { useContext } from "react"

import { Section as BaseSection } from "@/components"
import { SectionShellContext } from "@/components/Page/SectionShellContext"

import * as classes from "./Section.css"
import { TableSectionContextProvider } from "../Provider/TableSectionContext"

export function Section({ children }: { children: React.ReactNode }) {
	const insideSectionShell = useContext(SectionShellContext)

	return (
		<TableSectionContextProvider value={ {} }>
			<BaseSection fullHeight p={ insideSectionShell ? 0 : undefined } className={ clsx(classes.section) }>
				{ children }
			</BaseSection>
		</TableSectionContextProvider>
	)
}

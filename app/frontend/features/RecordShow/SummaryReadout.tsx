import clsx from "clsx"

import { Box, Link } from "@/components"

import * as classes from "./SummaryReadout.css"

export interface SummarySplitProps {
	children: React.ReactNode
	equal?: boolean
	className?: string
}

export function SummarySplit({ children, equal = false, className }: SummarySplitProps) {
	return (
		<Box className={ clsx(equal ? classes.splitEqual : classes.split, className) }>
			{ children }
		</Box>
	)
}

export interface SummaryReadoutProps {
	children: React.ReactNode
	className?: string
}

export function SummaryReadout({ children, className }: SummaryReadoutProps) {
	return (
		<Box className={ clsx(classes.readout, className) }>
			{ children }
		</Box>
	)
}

export interface SummaryReadoutBlockProps {
	heading?: React.ReactNode
	children: React.ReactNode
	className?: string
}

export function SummaryReadoutBlock({ heading, children, className }: SummaryReadoutBlockProps) {
	return (
		<Box className={ clsx(classes.readoutBlock, className) }>
			{ heading !== undefined && heading !== null && (
				<span className={ classes.readoutHeading }>{ heading }</span>
			) }
			{ children }
		</Box>
	)
}

export interface SummaryReadoutRowProps {
	label: React.ReactNode
	value: React.ReactNode
	href?: string
	alert?: boolean
	className?: string
}

export function SummaryReadoutRow({
	label,
	value,
	href,
	alert = false,
	className,
}: SummaryReadoutRowProps) {
	const valueClassName = clsx(classes.readoutValue, alert && classes.readoutValueAlert)

	return (
		<Box className={ clsx(classes.readoutRow, className) }>
			<span className={ classes.readoutLabel }>{ label }</span>
			{ href
				? (
					<Link href={ href } className={ clsx(valueClassName, classes.readoutLink) }>
						{ value }
					</Link>
				)
				: (
					<span className={ valueClassName }>
						{ value }
					</span>
				) }
		</Box>
	)
}

export interface SummaryReadoutHeroProps {
	label: React.ReactNode
	value: React.ReactNode
	className?: string
}

export function SummaryReadoutHero({ label, value, className }: SummaryReadoutHeroProps) {
	return (
		<Box className={ clsx(classes.readoutHero, className) }>
			<span className={ classes.readoutHeroLabel }>{ label }</span>
			<span className={ classes.readoutHeroValue }>{ value }</span>
		</Box>
	)
}

export interface SummaryLeftColumnProps {
	children: React.ReactNode
	className?: string
}

export function SummaryLeftColumn({ children, className }: SummaryLeftColumnProps) {
	return (
		<Box className={ clsx(classes.leftColumn, className) }>
			{ children }
		</Box>
	)
}

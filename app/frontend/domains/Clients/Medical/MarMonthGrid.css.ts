import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const scroller = css`
	overflow-x: auto;
	border: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.sm };
`

export const grid = css`
	border-collapse: collapse;
	font-size: ${ vars.fontSizes.xs };
	min-width: 100%;

	th, td {
		border: 1px solid light-dark(${ vars.colors.gray[2] }, ${ vars.colors.dark[5] });
		padding: 2px 4px;
		text-align: center;
		white-space: nowrap;
	}
`

export const medicationCell = css`
	position: sticky;
	left: 0;
	z-index: 1;
	text-align: left !important;
	min-width: 12rem;
	background-color: light-dark(${ vars.colors.white }, ${ vars.colors.dark[7] });
`

export const cellButton = css`
	all: unset;
	cursor: pointer;
	display: block;
	min-width: 1.6rem;
	font-weight: 600;
	border-radius: 2px;

	&:focus-visible {
		outline: 2px solid ${ vars.colors.blue[5] };
	}
`

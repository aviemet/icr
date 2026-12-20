import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const viewport = css`
	width: 100%;
`

export const chrome = css`
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	gap: ${ vars.spacing.md };
`

export const identity = css`
	display: flex;
	flex-direction: column;
	gap: 4px;
	min-width: 0;
`

export const subtitle = css`
	font-size: ${ vars.fontSizes.sm };
	color: ${ vars.colors.dimmed };
`

export const columns = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
	gap: ${ vars.spacing.md };

	@media (max-width: 48em) {
		grid-template-columns: 1fr;
	}
`

export const panel = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	min-width: 0;
`

export const rosterRow = css`
	position: relative;
	cursor: pointer;
	border-radius: ${ vars.radius.sm };
	padding: ${ vars.spacing.xs } ${ vars.spacing.sm };
	border: 1px solid transparent;

	&[data-active="true"] {
		border-color: light-dark(${ vars.colors.blue[4] }, ${ vars.colors.blue[7] });
		background: ${ vars.colors.primaryColors.light };

		&::after {
			content: "";
			position: absolute;
			top: 50%;
			right: -7px;
			transform: translateY(-50%);
			width: 0;
			height: 0;
			border-top: 6px solid transparent;
			border-bottom: 6px solid transparent;
			border-left: 6px solid light-dark(${ vars.colors.blue[4] }, ${ vars.colors.blue[7] });

			@media (max-width: 48em) {
				display: none;
			}
		}
	}

	&:not([data-active="true"]):hover {
		background: light-dark(${ vars.colors.gray[0] }, ${ vars.colors.dark[5] });
	}
`

export const list = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.xs };
`

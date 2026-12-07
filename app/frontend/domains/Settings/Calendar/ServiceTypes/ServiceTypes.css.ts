import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const table = css`
	&& th.actionsCell,
	&& td.actionsCell {
		width: 10rem;
		text-align: left;

		.mantine-datatable-header-cell-sortable-text {
			text-align: left;
		}

		& > * {
			margin-inline: 0;
		}
	}
`

export const colorSwatch = css`
	box-sizing: border-box;
	display: flex;
	width: 2rem;
	height: 1rem;
	border-radius: ${ vars.radius.sm };
	border: 1px solid ${ vars.colors.gray[4] };
	flex-shrink: 0;
	overflow: hidden;
`

export const swatchEvent = css`
	flex: 1;
	border-radius: ${ vars.radius.sm };
`

export const flagList = css`
	display: flex;
	flex-wrap: wrap;
	gap: ${ vars.spacing.xs };
`

export const flagSection = css`
	border: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.sm };
`

export const flagRow = css`
	padding-inline: ${ vars.spacing.md };

	&:not(:last-child) {
		border-bottom: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	}
`

import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const secondaryRow = css`
	display: grid;
	grid-template-columns: 1fr;
	gap: ${ vars.spacing.md };
	align-items: start;

	@media (min-width: ${ vars.breakpoints.md }) {
		grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
	}
`

export const customLinks = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	margin-top: ${ vars.spacing.sm };
	padding-top: ${ vars.spacing.sm };
	border-top: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
`

export const customLinksHeader = css`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: ${ vars.spacing.sm };
`

export const customLinksList = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.xs };
`

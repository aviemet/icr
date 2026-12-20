import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const list = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	margin: 0;
	padding: 0;
	list-style: none;
`

export const item = css`
	position: relative;
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: ${ vars.spacing.sm };
	min-width: 0;
	font-size: ${ vars.fontSizes.sm };

	&:has(> a:focus-visible) {
		outline: 2px solid ${ vars.colors.primaryColors.filled };
		outline-offset: 2px;
	}
`

export const content = css`
	&& {
		display: flex;
		gap: 2px;
		flex: 1;
		min-width: 0;
	}
`

export const stack = css`
	&& {
		flex-direction: column;
	}
`

export const row = css`
	&& {
		flex-direction: row;
		align-items: center;
		gap: ${ vars.spacing.sm };
	}
`

export const split = css`
	&& {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		gap: ${ vars.spacing.sm };
	}
`

export const overlay = css`
	&::after {
		content: "";
		position: absolute;
		inset: 0;
		border-radius: inherit;
	}

	&:focus-visible {
		outline: none;
	}
`

export const actions = css`
	position: relative;
	z-index: 1;
	display: flex;
	align-items: center;
	gap: ${ vars.spacing.xs };
	flex: 0 0 auto;
`

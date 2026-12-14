import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const root = css`
	position: relative;
	flex: 0 0 auto;
`

export const overlay = css`
	position: absolute;
	inset: 0;
	z-index: 2;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: ${ vars.spacing.xs };
	background-color: light-dark(
		color-mix(in srgb, ${ vars.colors.black } 45%, transparent),
		color-mix(in srgb, ${ vars.colors.black } 55%, transparent)
	);
	color: ${ vars.colors.white };
	font-size: 10px;
	font-weight: 600;
	line-height: 1.15;
	text-align: center;
	opacity: 0;
	transition: opacity 120ms ease;
	pointer-events: none;
`

export const trigger = css`
	position: relative;
	display: block;
	padding: 0;
	border: 0;
	background: transparent;
	border-radius: ${ vars.radius.md };
	cursor: pointer;
	overflow: hidden;
	line-height: 0;
	font: inherit;

	&:focus-visible {
		outline: 2px solid ${ vars.colors.primaryColors.filled };
		outline-offset: 2px;
	}

	&:hover .${ overlay },
	&:focus-visible .${ overlay } {
		opacity: 1;
	}
`

export const preview = css`
	display: block;
	width: 100%;
	max-width: 300px;
	margin: 0 auto;
`

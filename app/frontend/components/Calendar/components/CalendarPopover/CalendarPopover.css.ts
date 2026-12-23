import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

const motionTransition = "0.2s cubic-bezier(0.2, 0, 0, 1)"

export const container = css`
	position: absolute;
	z-index: 250;
	opacity: 1;
	transform: translateY(0);
	transition:
		opacity 0.12s ease-out,
		transform 0.12s ease-out,
		top ${ motionTransition },
		left ${ motionTransition };

	&[data-entering] {
		opacity: 0;
		transform: translateY(6px);
		transition: opacity 0.12s ease-out, transform 0.12s ease-out;
	}

	&[data-following] {
		transition: opacity 0.12s ease-out, transform 0.12s ease-out;
	}

	&[data-exiting] {
		opacity: 0;
		transform: translateY(6px);
	}

	@media (prefers-reduced-motion: reduce) {
		transition: none;
	}
`

export const eventColor = css`
	width: 12px;
	height: 12px;
	border-radius: 50%;
	flex-shrink: 0;
`

export const paper = css`
	padding: 0;
`

export const sizeAnimator = css`
	transition: width ${ motionTransition }, height ${ motionTransition };

	&[data-entering],
	&[data-following] {
		transition: none;
	}

	&[data-resizing] {
		overflow: hidden;
	}

	@media (prefers-reduced-motion: reduce) {
		transition: none;
	}
`

export const content = css`
	box-sizing: border-box;
	width: max-content;
	min-width: 300px;
	max-width: 400px;
	padding: ${ vars.spacing.md };
`

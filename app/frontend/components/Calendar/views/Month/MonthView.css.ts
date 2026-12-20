import { css } from "@linaria/core"
import { rem } from "@mantine/core"

import { borderColor } from "../../Calendar.css"

import { vars } from "@/lib/theme"

const headingHeight = rem(25)
export const eventHeight = rem(22)
const minEventRows = 4

export const monthView = css`
	position: relative;
	display: flex;  
	flex-direction: column;
	flex: 1 1 auto;
	min-height: 0;
	margin: 0;
`

export const animationContainer = css`
	position: relative;
	display: flex;
	flex-direction: column;
	flex: 1 1 auto;
	min-height: 0;
	width: 100%;
`

export const stickyDaysHeading = css`
	position: sticky;
	top: calc(0px - ${ vars.spacing.sm });
	z-index: 10;
`

export const daysHeading = css`
	width: 100%;
	margin: 0;
	align-items: stretch;
	display: flex;
	flex: none;
  background-color: light-dark(${ vars.colors.gray[0] }, ${ vars.colors.dark[8] });
	border-bottom: 1px solid ${ borderColor };

  &.stuck {
    border-top-left-radius: ${ vars.radius.lg };
    border-top-right-radius: ${ vars.radius.lg };
    border-bottom: none;
  }
`

export const daysContainer = css`
	margin: 0;
	display: flex;
	flex-direction: column;
	flex: 1 1 auto;
	min-height: 0;
`

export const row = css`
	position: relative;
	display: flex;
	flex: 1 1 0%;
	pointer-events: none;
	border-top-color: ${ borderColor };
	border-top-width: 1px;
	border-top-style: solid;
	padding-bottom: calc(${ vars.spacing.md } * var(--footer-lines, 1) + 2px);
`

export const columnHeading = css`
  flex: 1 1 0%;
  text-align: center;
  text-transform: uppercase;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: ${ vars.spacing.xxs };
  overflow: hidden;

  border-right-color: ${ borderColor };
  border-right-width: 1px;
  border-right-style: solid;

  &:last-child {
    border-right: none;
  }
`

export const rowLayerContainer = css`
	position: relative;
	display: flex;
	flex: 1;
	pointer-events: none;
`

export const backgroundLayer = css`
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
`

export const headingLayer = css`
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
`

export const contentLayer = css`
  position: relative;
  flex: 1;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(auto-fill, calc(${ eventHeight } + 2px));
  pointer-events: none;
  grid-auto-flow: dense;
  row-gap: 2px;
  column-gap: 3px;
  margin-top: ${ headingHeight };
  min-height: calc(${ minEventRows } * (${ eventHeight } + 2px));
`

export const outOfRange = css``
export const datePast = css``
export const dateTodayCell = css``

export const dateCellBackground = css`
  flex: 1 1 0%;
  pointer-events: all;
  background-color: none;
  transition: background-color 200ms linear;

  border-right-color: ${ borderColor };
  border-right-width: 1px;
  border-right-style: solid;

  &:last-child {
    border-right: none;
  }
  
  &:hover {
    background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[7] });
  }

  &.${ datePast } {
    background-color: light-dark(
      color-mix(in srgb, ${ vars.colors.gray[1] } 55%, transparent),
      color-mix(in srgb, ${ vars.colors.dark[6] } 35%, transparent)
    );

    &:hover {
      background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[6] });
    }
  }

  &.${ outOfRange } {
    background-color: light-dark(${ vars.colors.gray[2] }, ${ vars.colors.dark[6] });

    &:hover {
      background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[5] });
    }
  }

  &.${ dateTodayCell } {
    background-color: light-dark(
      color-mix(in srgb, ${ vars.colors.primaryColors[0] } 75%, ${ vars.colors.white }),
      color-mix(in srgb, ${ vars.colors.primaryColors.filled } 16%, ${ vars.colors.dark[7] })
    );

    &:hover {
      background-color: light-dark(
        color-mix(in srgb, ${ vars.colors.primaryColors[1] } 70%, ${ vars.colors.white }),
        color-mix(in srgb, ${ vars.colors.primaryColors.filled } 24%, ${ vars.colors.dark[7] })
      );
    }
  }
`

export const dateCellHeading = css`
  font-size: 14px;
  color: light-dark(${ vars.colors.dark[4] }, ${ vars.colors.gray[2] });
  background: transparent;
  height: ${ headingHeight };
  display: flex;
  justify-content: center;
  align-content: center;
  align-items: center;

  &.${ outOfRange } {
    color: light-dark(${ vars.colors.dark[2] }, ${ vars.colors.gray[2] });
  }
`

export const dateToday = css`
  --circle-width: calc(1.625rem * var(--mantine-scale));

  font-weight: 600;
  
  span {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    padding-top: 1px;
    width: var(--circle-width);
    height: var(--circle-width);
    border-radius: 100%;
    background-color: ${ vars.colors.primaryColors.filled };
    border: 1px solid light-dark(${ vars.colors.gray[4] }, ${ vars.colors.dark[4] });
    transition: all 200ms ease;

    &:hover {
      background: ${ vars.colors.blue[1] };
    }
  }
`

export const dateCellFooter = css`
  font-size: 12px;
  text-align: right;
  padding: 0 ${ vars.spacing.xxs };
  background: transparent;
  flex: 1 1 0%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
`

export const footerLayer = css`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  pointer-events: none;
  height: calc(${ vars.spacing.md } * var(--footer-lines, 1));
`

import { RichTextEditor as MantineRTE, Link, type RichTextEditorProps as MantineRTEProps } from "@mantine/tiptap"
import Highlight from "@tiptap/extension-highlight"
import SubScript from "@tiptap/extension-subscript"
import Superscript from "@tiptap/extension-superscript"
import TextAlign from "@tiptap/extension-text-align"
import Underline from "@tiptap/extension-underline"
import { useEditor } from "@tiptap/react"
import { BubbleMenu, FloatingMenu } from "@tiptap/react/menus"
import StarterKit from "@tiptap/starter-kit"
import clsx from "clsx"
import React, { useEffect } from "react"

import * as classes from "./RichTextEditor.css"
import { DEFAULT_LABELS } from "./tiptapLabels"

export interface RichTextEditorProps extends Omit<MantineRTEProps, "children" | "editor" | "onChange"> {
	ref?: React.Ref<HTMLDivElement>
	children?: string
	onChange?: (value: string) => void
	toolbar?: boolean
}

export function RichTextEditor({ children, onChange, ref, className, toolbar = true, ...props }: RichTextEditorProps) {
	const editor = useEditor({
		extensions: [
			StarterKit.configure({
				link: false,
				underline: false,
			}),
			Underline,
			Link,
			Superscript,
			SubScript,
			Highlight,
			TextAlign.configure({ types: ["heading", "paragraph"] }),
		],
		content: children,
		onUpdate: ({ editor: currentEditor }) => {
			onChange?.(currentEditor.getHTML())
		},
	})

	useEffect(() => {
		if(!editor || children === undefined) return
		if(editor.getHTML() === children) return

		editor.commands.setContent(children, { emitUpdate: false })
	}, [children, editor])

	return (
		<MantineRTE
			ref={ ref }
			editor={ editor }
			labels={ DEFAULT_LABELS }
			className={ clsx(classes.root, className) }
			{ ...props }
		>
			{ toolbar && (
				<MantineRTE.Toolbar sticky stickyOffset={ 60 }>
					<MantineRTE.ControlsGroup>
						<MantineRTE.Bold />
						<MantineRTE.Italic />
						<MantineRTE.Underline />
						<MantineRTE.Strikethrough />
						<MantineRTE.ClearFormatting />
						<MantineRTE.Highlight />
						<MantineRTE.Code />
					</MantineRTE.ControlsGroup>

					<MantineRTE.ControlsGroup>
						<MantineRTE.H1 />
						<MantineRTE.H2 />
						<MantineRTE.H3 />
						<MantineRTE.H4 />
					</MantineRTE.ControlsGroup>

					<MantineRTE.ControlsGroup>
						<MantineRTE.Blockquote />
						<MantineRTE.Hr />
						<MantineRTE.BulletList />
						<MantineRTE.OrderedList />
						<MantineRTE.Subscript />
						<MantineRTE.Superscript />
					</MantineRTE.ControlsGroup>

					<MantineRTE.ControlsGroup>
						<MantineRTE.Link />
						<MantineRTE.Unlink />
					</MantineRTE.ControlsGroup>

					<MantineRTE.ControlsGroup>
						<MantineRTE.AlignLeft />
						<MantineRTE.AlignCenter />
						<MantineRTE.AlignJustify />
						<MantineRTE.AlignRight />
					</MantineRTE.ControlsGroup>
				</MantineRTE.Toolbar>
			) }

			{ editor && (
				<BubbleMenu editor={ editor }>
					<MantineRTE.ControlsGroup>
						<MantineRTE.Bold />
						<MantineRTE.Italic />
						<MantineRTE.Link />
					</MantineRTE.ControlsGroup>
				</BubbleMenu>
			) }

			{ editor && (
				<FloatingMenu editor={ editor }>
					<MantineRTE.ControlsGroup>
						<MantineRTE.H1 />
						<MantineRTE.H2 />
						<MantineRTE.BulletList />
					</MantineRTE.ControlsGroup>
				</FloatingMenu>
			) }
			<MantineRTE.Content />
		</MantineRTE>
	)
}

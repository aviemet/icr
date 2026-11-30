export async function resizeImageToExact(
	file: File,
	width: number,
	height: number,
): Promise<File> {
	const bitmap = await createImageBitmap(file)
	const canvas = document.createElement("canvas")
	canvas.width = width
	canvas.height = height
	const context = canvas.getContext("2d")
	if(!context) {
		bitmap.close()
		return file
	}

	const scale = Math.max(width / bitmap.width, height / bitmap.height)
	const scaledWidth = bitmap.width * scale
	const scaledHeight = bitmap.height * scale
	const offsetX = (width - scaledWidth) / 2
	const offsetY = (height - scaledHeight) / 2
	context.drawImage(bitmap, offsetX, offsetY, scaledWidth, scaledHeight)
	bitmap.close()

	const outputType = file.type === "image/png" ? "image/png" : "image/jpeg"
	const blob = await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((result) => {
			if(result) {
				resolve(result)
			} else {
				reject(new Error("Could not encode resized image"))
			}
		}, outputType, 0.92)
	})

	const extension = outputType === "image/png" ? "png" : "jpg"
	const baseName = file.name.replace(/\.[^.]+$/, "") || "logo"
	return new File([blob], `${baseName}.${extension}`, { type: outputType })
}

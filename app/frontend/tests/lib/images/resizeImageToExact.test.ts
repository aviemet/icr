import { beforeEach, describe, expect, it, vi } from "vitest"

import { resizeImageToExact } from "@/lib/images/resizeImageToExact"

describe("resizeImageToExact", () => {
	beforeEach(() => {
		vi.restoreAllMocks()
	})

	it("center-crops and scales to the exact pixel size", async () => {
		const bitmap = {
			width: 200,
			height: 100,
			close: vi.fn(),
		}
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap))

		const drawImage = vi.fn()
		const toBlob = vi.fn((callback: BlobCallback) => {
			callback(new Blob(["resized"], { type: "image/png" }))
		})
		vi.spyOn(document, "createElement").mockImplementation((tagName: string) => {
			if(tagName === "canvas") {
				return {
					width: 0,
					height: 0,
					getContext: () => ({ drawImage }),
					toBlob,
				} as unknown as HTMLCanvasElement
			}
			return document.createElement(tagName)
		})

		const file = new File(["source"], "brand.png", { type: "image/png" })
		const result = await resizeImageToExact(file, 50, 50)

		expect(drawImage).toHaveBeenCalledWith(bitmap, -25, 0, 100, 50)
		expect(bitmap.close).toHaveBeenCalled()
		expect(result).toBeInstanceOf(File)
		expect(result.name).toBe("brand.png")
		expect(result.type).toBe("image/png")
	})
})

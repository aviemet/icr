module Documents
  class Upload
    ALLOWED_CONTENT_TYPES = DocumentVersion::ALLOWED_CONTENT_TYPES

    def self.accept?(upload)
      return false if upload.blank?
      return false unless ALLOWED_CONTENT_TYPES.include?(upload.content_type)
      return false if upload.size >= Attachment::Config.max_document_size

      detected = detected_type(upload)
      ALLOWED_CONTENT_TYPES.include?(detected) && detected == upload.content_type
    end

    def self.detected_type(upload)
      io = upload.respond_to?(:tempfile) ? upload.tempfile : upload
      io.rewind if io.respond_to?(:rewind)
      header = io.read(16).to_s
      io.rewind if io.respond_to?(:rewind)
      bytes = header.b.bytes

      return "application/pdf" if header.start_with?("%PDF")
      return "image/png" if bytes.first(4) == [137, 80, 78, 71]
      return "image/jpeg" if bytes.first(3) == [255, 216, 255]
      return "application/msword" if bytes.first(4) == [208, 207, 17, 224]

      filename = upload.original_filename.to_s
      if bytes.first(2) == [80, 75] && filename.end_with?(".docx")
        return "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      end

      nil
    end
  end
end

module Documents
  class Stream
    def self.call(version:, user:, request:)
      SensitiveAccessEvent.record!(
        user: user,
        action: "document_download",
        record: version.document,
        request: request,
        metadata: {
          "document_version_id" => version.id,
          "version" => version.version_number,
        },
      )

      {
        data: version.file.download,
        filename: version.file.filename.to_s,
        type: version.file.content_type.presence || "application/octet-stream",
      }
    end
  end
end

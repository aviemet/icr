module Documents
  class ImportLegacyAttachments
    RECORD_TYPES = %w[Client Employee Identification].freeze

    def self.call
      ActiveStorage::Attachment.where(name: "documents", record_type: RECORD_TYPES).find_each do |attachment|
        import(attachment)
      end
    end

    def self.revert!
      Document.includes(document_versions: { file_attachment: :blob }).find_each do |document|
        version = document.document_versions.min_by(&:version_number)
        next if version.nil? || !version.file.attached?

        blob = ActiveStorage::Blob.create_and_upload!(
          io: StringIO.new(version.file.download),
          filename: version.file.filename.to_s,
          content_type: version.file.content_type,
        )
        ActiveStorage::Attachment.create!(
          name: "documents",
          record: document.documentable,
          blob: blob,
        )
        document.destroy!
      end
    end

    def self.import(attachment)
      record = attachment.record
      return if record.nil?

      blob = attachment.blob
      filename = blob.filename.to_s
      bytes = blob.download
      document = record.documents.build(
        title: filename,
        category: category_for(record),
      )
      version = document.document_versions.build
      version.file.attach(
        io: StringIO.new(bytes),
        filename: filename,
        content_type: blob.content_type,
      )
      document.save!
      attachment.purge
    end

    def self.category_for(record)
      name = record.is_a?(Identification) ? "Identification" : "Other"
      Category.find_or_create_by!(name: name, categorizable_type: "Document") do |category|
        category.system = true
      end
    end
  end
end

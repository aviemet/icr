module Documents
  class Attach
    def self.create!(document:, file:, uploaded_by:)
      version = document.document_versions.build(uploaded_by: uploaded_by)
      attach_file!(version, file)
      document.save!
      document
    end

    def self.append!(document:, file:, uploaded_by:)
      version = document.document_versions.build(uploaded_by: uploaded_by)
      attach_file!(version, file)
      version.save!
      version
    end

    def self.attach_file!(version, file)
      unless Documents::Upload.accept?(file)
        version.errors.add(:file, :invalid)
        raise ActiveRecord::RecordInvalid, version
      end

      version.file.attach(file)
    end
  end
end

module IncidentReports
  class SirTemplateUpload
    class InvalidTemplate < StandardError; end

    def self.call(company:, upload:)
      new(company: company, upload: upload).call
    end

    def initialize(company:, upload:)
      @company = company
      @upload = upload
    end

    def call
      center = company.regional_center
      template = SirTemplates.for_code(center&.code)
      raise InvalidTemplate, "no template" if template.nil? || upload.blank?

      bytes = upload.respond_to?(:read) ? upload.read : upload.to_s
      bytes = bytes.b
      plain = OfficeCrypto.encrypted?(bytes) ? OfficeCrypto.decrypt(bytes, template::PASSWORD) : bytes
      uploaded_kinds = DocxFields.sequence(plain).map(&:first)
      shipped_kinds = template.sequence_for(template.shipped_bytes).map(&:first)
      raise InvalidTemplate, "mismatch" unless uploaded_kinds == shipped_kinds

      company.sir_template_override.attach(
        io: StringIO.new(plain),
        filename: upload.respond_to?(:original_filename) ? upload.original_filename : "sir-template.docx",
        content_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      )
      company.update!(
        sir_template_override_code: center.code,
        sir_template_override_revision: template::REVISION,
      )
      company
    end

    private

    attr_reader :company, :upload
  end
end

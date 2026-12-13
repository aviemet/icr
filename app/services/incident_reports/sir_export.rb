module IncidentReports
  class SirExport
    def self.call(incident_report:, user:, regional_center: nil)
      new(incident_report: incident_report, user: user, regional_center: regional_center).call
    end

    def initialize(incident_report:, user:, regional_center: nil)
      @incident_report = incident_report
      @user = user
      @regional_center = regional_center
    end

    def call
      center = regional_center || incident_report.regional_center || incident_report.client&.regional_center || Company.instance.regional_center
      payload = SirExportPayload.call(incident_report)
      payload[:regional_center_name] = center&.name
      template = SirTemplates.for_code(center&.code)

      if template
        {
          content: template.fill(payload, template_bytes: template_bytes_for(center, template)),
          filename: export_filename(center, "docx"),
          content_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }
      else
        {
          content: CanonicalSirPdf.call(incident_report, payload, user),
          filename: export_filename(center, "pdf"),
          content_type: "application/pdf",
        }
      end
    end

    private

    attr_reader :incident_report, :user, :regional_center

    def export_filename(center, extension)
      "#{SirTitle.call(incident_report: incident_report, regional_center: center)}.#{extension}"
    end

    def template_bytes_for(center, template)
      company = Company.instance
      if company.sir_template_override.attached? && company.sir_template_override_code == center&.code
        bytes = company.sir_template_override.download
        return OfficeCrypto.encrypted?(bytes) ? OfficeCrypto.decrypt(bytes, template::PASSWORD) : bytes
      end

      template.shipped_bytes
    end
  end
end

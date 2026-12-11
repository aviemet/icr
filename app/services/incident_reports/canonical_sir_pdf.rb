module IncidentReports
  class CanonicalSirPdf
    def self.call(incident_report, payload, user)
      new(incident_report, payload, user).call
    end

    def initialize(incident_report, payload, user)
      @incident_report = incident_report
      @payload = payload
      @user = user
    end

    def call
      center = payload[:regional_center_name].presence || "Regional Center"
      Reports::Custom::Pdf::Document.build(title: "Internal Special Incident Report", user: user) do |pdf|
        pdf.draw_title_banner
        pdf.label_value("Internal SIR for", center)
        pdf.label_value("Regional Center", center)
        pdf.label_value("Client", payload[:client_name])
        pdf.label_value("Date of Birth", payload[:client_dob])
        pdf.label_value("UCI", payload[:client_uci])
        pdf.label_value("Occurred", [payload[:incident_date], payload[:incident_time]].compact_blank.join(" "))
        pdf.label_value("Location", payload[:location])
        pdf.section("Incident Types")
        pdf.paragraph(Array(payload[:incident_types]).join(", "))
        pdf.section("Description")
        pdf.paragraph(payload[:description])
        pdf.section("Immediate Action")
        pdf.paragraph(payload[:immediate_action])
        pdf.section("Prevention Plan")
        pdf.paragraph(payload[:prevention_plan])
        pdf.section("Witnesses")
        pdf.paragraph(payload[:witnesses])
      end
    end

    private

    attr_reader :incident_report, :payload, :user
  end
end

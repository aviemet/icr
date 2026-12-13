require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Incident report SIR export" do
  def rceb_center
    RegionalCenter.find_by(code: "rceb") || create(:regional_center, code: "rceb", name: "Regional Center of the East Bay")
  end

  describe "as admin" do
    login_user(:admin)

    it "downloads the export and records a sensitive access event" do
      report = create(
        :incident_report,
        regional_center: rceb_center,
        client_name: "Jordan Hale",
        occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
      )

      expect {
        get sir_export_incident_report_url(report)
      }.to change { SensitiveAccessEvent.where(action: "incident_report_sir_export", record_id: report.id).count }.by(1)

      expect(response).to be_successful
      disposition = CGI.unescape(response.headers["Content-Disposition"])
      expect(disposition).to include("attachment")
      expect(disposition).to include("SIR - Jordan Hale - December 9, 2026")
      expect(response.body.b.start_with?(IncidentReports::CompoundFile::SIGNATURE)).to be(true)
    end

    it "ships sir export links for the report regional center" do
      report = create(:incident_report, regional_center: rceb_center)

      get incident_report_url(report)

      exports = inertia.props[:incident_report][:sir_exports] || inertia.props[:incident_report]["sir_exports"]
      expect(exports).to be_present
      expect(exports.first[:href] || exports.first["href"]).to include(report.id)
      expect(exports.first[:href] || exports.first["href"]).to include("sir_export")
    end

    it "keeps category aligned when incident types are saved" do
      report = create(:incident_report)
      abuse = Category.type("IncidentReport").find_by!(name: "Suspected Abuse/Exploitation", parent_id: nil)

      patch incident_report_url(report), params: {
        incident_report: { incident_types: ["abuse_physical"], category_id: report.category_id },
      }

      expect(report.reload.category_id).to eq(abuse.id)
      expect(report.incident_types).to eq(["abuse_physical"])
    end
  end

  describe "without incident show permission" do
    it "denies the export" do
      employee = create(:employee, :employed)
      user = create(:user, person: employee.person)
      sign_in user
      report = create(:incident_report, regional_center: rceb_center)

      expect {
        get sir_export_incident_report_url(report)
      }.not_to change(SensitiveAccessEvent, :count)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
      expect(response.body.b.start_with?(IncidentReports::CompoundFile::SIGNATURE)).to be(false)
    end
  end
end

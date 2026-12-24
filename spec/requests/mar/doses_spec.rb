require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/mar/doses" do
  include_context "with frozen time"

  let(:client) { create(:client) }
  let(:facilitator) { mar_staff(title: "Facilitator") }
  let(:dose) do
    create(:mar_dose, schedule: scheduled_prescription(client:).mar_schedules.first, due_at: 3.hours.ago, status: :missed)
  end

  before do
    Flipper.enable(:medication_administration)
    sign_in facilitator.first
  end

  describe "POST /mar/doses/:id/review" do
    let!(:notification) do
      create(:notification, user: facilitator.first, subject: dose, requires_acknowledgement: true)
    end

    it "requires notes" do
      post review_mar_dose_url(dose), params: { review_notes: "" }

      expect(session[:inertia_errors].keys.map(&:to_s)).to include("review_notes")
      expect(dose.reload.reviewed_at).to be_nil
      expect(notification.reload).not_to be_acknowledged
    end

    it "stores the review and acknowledges the alert" do
      post review_mar_dose_url(dose), params: { review_notes: "Client was at the clinic" }

      expect(dose.reload).to have_attributes(review_notes: "Client was at the clinic", reviewed_at: Time.current)
      expect(notification.reload).to be_acknowledged
    end

    it "refuses attendants" do
      attendant = mar_staff
      attend!(attendant.last, client)
      sign_in attendant.first

      post review_mar_dose_url(dose), params: { review_notes: "Fine" }

      expect(dose.reload.reviewed_at).to be_nil
    end
  end

  describe "POST /mar/doses/:id/incident" do
    it "files one medication-error report however many times it is pressed" do
      expect {
        2.times { post incident_mar_dose_url(dose) }
      }.to change(IncidentReport, :count).by(1)

      report = dose.reload.incident_report
      expect(report).to have_attributes(client_id: client.id, med_error_type: "missed_dose", occurred_at: dose.due_at)
      expect(response).to redirect_to(edit_incident_report_path(report))
    end
  end
end

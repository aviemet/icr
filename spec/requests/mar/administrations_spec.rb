require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/mar/administrations" do
  include_context "with frozen time"

  let(:client) { create(:client) }
  let(:attendant) { mar_staff }
  let(:prescription) { scheduled_prescription(client:) }
  let(:dose) { create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: Time.current) }

  before do
    Flipper.enable(:medication_administration)
    Setting.mar_require_active_shift = false
    Setting.mar_requirement_ids = []
    attend!(attendant.last, client)
    sign_in attendant.first
  end

  def error_keys
    (session[:inertia_errors] || {}).keys.map(&:to_s)
  end

  describe "POST /mar/administrations" do
    def record(**params)
      post mar_administrations_url, params: {
        prescription_id: prescription.id, dose_id: dose.id, outcome: "given", attested: "1", reason: "Off shift", **params
      }
    end

    it "records the dose for the signed-in employee" do
      record

      expect(response).to redirect_to(med_pass_path(client: client.slug))
      expect(dose.reload).to be_given
      expect(dose.administrations.sole.administered_by).to eq(attendant.last)
    end

    it "returns validation errors and leaves the dose pending" do
      record(attested: "0")

      expect(error_keys).to include("attested")
      expect(dose.reload).to be_pending
    end

    it "hides prescriptions of clients outside the caseload" do
      sign_in mar_staff.first

      record

      expect(response).to have_http_status(:not_found)
      expect(dose.reload).to be_pending
    end
  end

  describe "POST /mar/administrations/:id/void" do
    let!(:administration) { create(:mar_administration, prescription:, dose:, administered_by: attendant.last) }

    it "lets the recorder void within the grace period" do
      post void_mar_administration_url(administration), params: { void_reason: "Wrong client" }

      expect(administration.reload).to be_voided
    end

    it "requires a reason" do
      post void_mar_administration_url(administration), params: { void_reason: "" }

      expect(error_keys).to include("void_reason")
      expect(administration.reload).not_to be_voided
    end

    it "refuses the recorder once the grace period has passed" do
      administration.update_columns(created_at: (Setting.mar_void_grace_minutes.to_i + 1).minutes.ago) # rubocop:disable Rails/SkipsModelValidations

      post void_mar_administration_url(administration), params: { void_reason: "Wrong client" }

      expect(administration.reload).not_to be_voided
    end
  end

  describe "POST /mar/administrations/:id/follow_up" do
    let(:administration) { create(:mar_administration, prescription: prn_prescription(client:), administered_by: attendant.last) }
    let!(:notification) { create(:notification, user: attendant.first, subject: administration, kind: "mar_prn_follow_up") }

    it "stores the effectiveness and clears the reminder" do
      post follow_up_mar_administration_url(administration), params: { prn_effectiveness: "effective" }

      expect(administration.reload).to be_prn_effectiveness_effective
      expect(administration.prn_followed_up_at).to eq(Time.current)
      expect(notification.reload).to be_read
    end

    it "rejects an unknown effectiveness" do
      post follow_up_mar_administration_url(administration), params: { prn_effectiveness: "great" }

      expect(error_keys).to include("prn_effectiveness")
      expect(administration.reload.prn_followed_up_at).to be_nil
      expect(notification.reload).not_to be_read
    end
  end
end

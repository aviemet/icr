require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/settings/on_call" do
  let(:job_title) { create(:job_title) }
  let(:facilitator) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([facilitator, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  context "when signed in as an admin" do
    before { sign_in create(:user, :admin) }

    it "renders the settings page with the panel payload" do
      get settings_on_call_url

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Settings/OnCall"
    end

    it "redirects back to the on-call settings page after saving" do
      patch settings_on_call_url, params: { on_call: { on_call_label: "Pager" } }

      expect(response).to redirect_to(settings_on_call_path)
    end

    it "updates the label" do
      patch settings_on_call_url, params: { on_call: { on_call_label: "Pager" } }

      expect(Setting.on_call_label).to eq("Pager")
    end

    it "keeps on-call enabled when the browser posts the checked switch value" do
      patch settings_on_call_url, params: { on_call: { on_call_enabled: "on", on_call_label: "Pager" } }

      expect(Setting.on_call_enabled?).to be(true)
    end

    it "saves the auto-add toggle and the gating requirements" do
      requirement = create(:requirement, name: "CPR")

      patch settings_on_call_url, params: {
        on_call: { on_call_auto_add_members: "false", on_call_requirement_ids: [requirement.id] },
      }

      expect(Setting.on_call_auto_add_members).to be(false)
      expect(Setting.on_call_requirement_ids).to eq([requirement.id])
    end

    it "disables on-call when the form posts an explicit false" do
      patch settings_on_call_url, params: { on_call: { on_call_enabled: "false" } }

      expect(Setting.on_call_enabled?).to be(false)
    end

    it "applies a rotation edit from now" do
      patch settings_on_call_url, params: { on_call: { employee_ids: [bravo.id.to_s, facilitator.id.to_s] } }

      expect(OnCall::Period.holder_at(Time.current)&.employee).to eq(bravo)
    end

    it "assigns a shift, edits its times, and restores the rotation" do
      post settings_on_call_shifts_url, params: {
        shift: {
          employee_id: bravo.id,
          starts_at: pacific_time(2026, 12, 2, 12, 0).iso8601,
          ends_at: pacific_time(2026, 12, 2, 18, 0).iso8601,
          reason: "Covering",
        },
      }
      period = OnCall::Period.override_source.sole
      expect(OnCall::CurrentAssignment.call(time: pacific_time(2026, 12, 2, 13, 0)).employee).to eq(bravo)

      patch settings_on_call_shift_url(period), params: { shift: { ends_at: pacific_time(2026, 12, 2, 15, 0).iso8601 } }
      expect(period.reload.ends_at).to eq(pacific_time(2026, 12, 2, 15, 0))
      expect(period.override.ends_at).to eq(pacific_time(2026, 12, 2, 15, 0))

      delete settings_on_call_shift_url(period)

      expect(OnCall::Period.exists?(period.id)).to be(false)
      restored = OnCall::Period.holder_at(pacific_time(2026, 12, 2, 13, 0))
      expect(restored).to be_present
      expect(restored.source).to eq(OnCall::Period::SOURCE_ROTATION)
      expect(restored.employee).to eq(facilitator)
    end

    it "assigns a shift that starts now while the current shift is active" do
      post settings_on_call_shifts_url, params: {
        shift: { employee_id: bravo.id, starts_at: Time.current.iso8601, ends_at: pacific_time(2026, 12, 3, 10, 0).iso8601 },
      }

      expect(response).to redirect_to(settings_on_call_path)
      expect(OnCall::Period.holder_at(1.minute.from_now)&.employee).to eq(bravo)
    end

    it "returns field-keyed errors when a shift ends before it starts" do
      period = OnCall::Period.rotation_source.order(:starts_at).first

      patch settings_on_call_shift_url(period), params: { shift: { ends_at: period.starts_at - 1.hour } }

      expect(period.reload.ends_at).to be > period.starts_at
      expect(flash[:alert]).to be_present
    end

    it "refuses to extend a shift into its neighbor" do
      period = OnCall::Period.rotation_source.order(:starts_at).first
      original_end = period.ends_at

      patch settings_on_call_shift_url(period), params: { shift: { ends_at: (original_end + 1.day).iso8601 } }

      expect(period.reload.ends_at).to eq(original_end)
    end
  end

  context "without settings access" do
    before { sign_in create(:user, :with_role, role: :employee) }

    it "refuses to change the label" do
      patch settings_on_call_url, params: { on_call: { on_call_label: "Pager" } }

      expect(response).to have_http_status(:redirect)
      expect(Setting.on_call_label).to eq("E-Pager")
    end
  end
end

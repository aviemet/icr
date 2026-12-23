require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/on_call/schedule" do
  let(:job_title) { create(:job_title) }
  let(:holder) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:user) { create(:user, person: holder.person) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7, handoff_time: "08:00")
    set_rotation_members!([holder])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  context "when signed in" do
    before { sign_in user }

    it "renders the read-only schedule with the current holder and periods" do
      get on_call_schedule_url

      expect(response).to have_http_status(:ok)
      expect(inertia.component).to eq("Operations/OnCall/Schedule")
      expect(inertia.props[:label]).to eq("E-Pager")
      expect(inertia.props[:handoff_time]).to eq("08:00")
      expect(inertia.props[:current]).to include(
        "employee_name" => holder.person.name,
        "employee_slug" => holder.slug,
      )
      expect(inertia.props[:periods]).to be_present
      expect(inertia.props[:periods].pluck("employee_id")).to include(holder.id)
    end
  end

  context "when on-call is disabled" do
    before do
      Setting.on_call_enabled = false
      sign_in user
    end

    it "refuses access" do
      get on_call_schedule_url

      expect(response).to have_http_status(:redirect)
    end
  end

  context "when signed out" do
    it "refuses access" do
      get on_call_schedule_url

      expect(response).to have_http_status(:redirect)
    end
  end
end

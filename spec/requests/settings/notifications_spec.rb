require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Notifications", type: :request do
  login_user(:admin)

  describe "GET /settings/notifications" do
    it "renders a successful response" do
      get settings_notifications_url
      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Notifications"
    end
  end

  describe "PATCH /settings/notifications" do
    it "updates the payroll approval reminders toggle on and off via JSON payload" do
      Setting.notifications_payroll_approval_reminders = true

      patch settings_notifications_url,
        params: { settings: { notifications_payroll_approval_reminders: false } },
        as: :json

      expect(response).to redirect_to(settings_notifications_path)
      expect(Setting.notifications_payroll_approval_reminders).to be(false)

      patch settings_notifications_url,
        params: { settings: { notifications_payroll_approval_reminders: true } },
        as: :json

      expect(response).to redirect_to(settings_notifications_path)
      expect(Setting.notifications_payroll_approval_reminders).to be(true)
    end

    it "updates the schedule alerts email toggle on and off via JSON payload" do
      Setting.notifications_schedule_alerts = true

      patch settings_notifications_url,
        params: { settings: { notifications_schedule_alerts: false } },
        as: :json

      expect(response).to redirect_to(settings_notifications_path)
      expect(Setting.notifications_schedule_alerts).to be(false)

      patch settings_notifications_url,
        params: { settings: { notifications_schedule_alerts: true } },
        as: :json

      expect(response).to redirect_to(settings_notifications_path)
      expect(Setting.notifications_schedule_alerts).to be(true)
    end

    it "rolls back the update when persistence raises" do
      Setting.notifications_payroll_approval_reminders = true
      allow(Setting).to receive(:notifications_payroll_approval_reminders=).and_raise(StandardError, "boom")

      patch settings_notifications_url, params: {
        settings: { notifications_payroll_approval_reminders: false },
      }

      expect(response).to redirect_to(settings_notifications_path)
      expect(Setting.notifications_payroll_approval_reminders).to be(true)
      expect(flash[:alert][:message]).to eq(I18n.t("settings.errors.update_failed"))
    end
  end
end

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Notifications", type: :request do
  login_user(:admin)

  def recipient_rows(rule)
    rule.recipients.reload.map { |recipient| [recipient.relationship, recipient.job_title_id, recipient.channels] }
  end

  describe "GET /settings/notifications" do
    it "renders one row per visible catalog rule" do
      Flipper.disable(:medication_administration)

      get settings_notifications_url

      expect_inertia.to render_component "Settings/Notifications"
      keys = inertia.props[:rules].pluck(:key)
      expect(keys).to eq(Notifications::Catalog.entries.reject { |entry| entry.group == "medication" }.map(&:key) - Notifications::Catalog::CLOCK_KEYS)
    end

    it "includes medication and clock rules when their features are enabled" do
      Flipper.enable(:medication_administration)
      Flipper.enable(:evv_clock)

      get settings_notifications_url

      expect(inertia.props[:rules].pluck(:key)).to eq(Notifications::Catalog.rule_keys)
    ensure
      Flipper.disable(:medication_administration)
      Flipper.disable(:evv_clock)
    end

    it "ships each rule's recipient rows with their own channels" do
      get settings_notifications_url

      payroll = inertia.props[:rules].find { |rule| rule[:key] == "payroll_approval_reminder" }
      expect(payroll[:recipients].map { |recipient| [recipient[:relationship], recipient[:channels]] })
        .to eq([["timesheet_approvers", ["email"]], ["admins", ["email"]]])
    end
  end

  describe "PATCH /settings/notifications" do
    it "saves different channels for different recipients of one rule" do
      director_title = create(:job_title)

      patch settings_notifications_url, params: {
        rules: {
          scheduling_alert: {
            enabled: false,
            recipients: [
              { relationship: "client_facilitator", channels: %w[bell email sms] },
              { job_title_id: director_title.id, channels: ["bell"] },
            ],
          },
        },
      }, as: :json

      expect(response).to redirect_to(settings_notifications_path)
      rule = NotificationRule.for("scheduling_alert")
      expect(rule.enabled).to be(false)
      expect(recipient_rows(rule)).to contain_exactly(
        ["client_facilitator", nil, %w[bell email sms]],
        [nil, director_title.id, ["bell"]],
      )
    end

    it "removes every recipient when the list is submitted empty" do
      patch settings_notifications_url, params: {
        rules: { scheduling_alert: { enabled: true, recipients: [] } },
      }, as: :json

      expect(NotificationRule.for("scheduling_alert").recipients.reload).to be_empty
    end

    it "rejects a relationship the rule does not allow and keeps the saved recipients" do
      patch settings_notifications_url, params: {
        rules: {
          payroll_approval_reminder: {
            enabled: true,
            recipients: [{ relationship: "attendant_on_shift", channels: ["email"] }],
          },
        },
      }, as: :json

      expect(response).to redirect_to(settings_notifications_path)
      expect(recipient_rows(NotificationRule.for("payroll_approval_reminder")))
        .to eq([["timesheet_approvers", nil, ["email"]], ["admins", nil, ["email"]]])
    end

    it "requires the bell on each recipient of a rule that needs acknowledgement and reports the row" do
      Flipper.enable(:medication_administration)

      patch settings_notifications_url, params: {
        rules: {
          mar_missed: {
            enabled: true,
            recipients: [
              { relationship: "client_facilitator", channels: %w[bell email] },
              { relationship: "on_call", channels: ["email"] },
            ],
          },
        },
      }, as: :json
      follow_redirect!

      expect(inertia.props[:errors]).to have_key(:"rules.mar_missed.recipients.1.channels")
      expect(recipient_rows(NotificationRule.for("mar_missed"))).to eq([["client_facilitator", nil, %w[bell email]]])
    ensure
      Flipper.disable(:medication_administration)
    end

    it "ignores medication rules while medication administration is off" do
      Flipper.disable(:medication_administration)

      patch settings_notifications_url, params: {
        rules: { mar_due: { enabled: false, recipients: [] } },
      }, as: :json

      expect(NotificationRule.for("mar_due").enabled).to be(true)
    end
  end

  describe "as employee" do
    login_user(:employee)

    it "forbids users who cannot manage settings" do
      patch settings_notifications_url, params: {
        rules: { scheduling_alert: { enabled: false, recipients: [] } },
      }, as: :json

      expect(NotificationRule.for("scheduling_alert").enabled).to be(true)
    end
  end
end

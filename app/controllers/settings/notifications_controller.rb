class Settings::NotificationsController < ApplicationController
  include SettingsAccess

  RULE_ATTRIBUTES = [:enabled, { recipients: [[:relationship, :job_title_id, { channels: [] }]] }].freeze

  # @route GET /settings/notifications (settings_notifications)
  def show
    render inertia: "Settings/Notifications", props: {
      rules: -> { NotificationRules::IndexSerializer.many(visible_rules) },
      job_title_options: -> { Employee::JobTitle.order(:name).render(:options) },
    }
  end

  # @route PUT /settings/notifications (settings_notifications)
  # @route PATCH /settings/notifications (settings_notifications)
  def update
    Notifications::UpdateRules.call(rules_params.to_h.slice(*visible_keys))
    redirect_to settings_notifications_path, notice: t("settings.notices.updated")
  rescue ActiveRecord::RecordInvalid => e
    redirect_to settings_notifications_path, alert: t("settings.errors.update_failed"), inertia: { errors: rule_errors(e.record) }
  end

  private

  def visible_keys
    Notifications::Catalog.visible_keys(current_user)
  end

  def visible_rules
    keys = visible_keys
    NotificationRule.includes(:recipients).where(key: keys).index_by(&:key).then do |rules_by_key|
      keys.map { |key| rules_by_key[key] || NotificationRule.for(key) }
    end
  end

  def rule_errors(rule)
    rule.errors.to_hash.transform_keys do |attribute|
      path = attribute.to_s.gsub(/\[(\d+)\]/, '.\1')
      "rules.#{rule.key}.#{path}"
    end
  end

  def rules_params
    params.expect(rules: Notifications::Catalog.rule_keys.index_with { RULE_ATTRIBUTES })
  end
end

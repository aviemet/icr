module SettingsPersistence
  private

  def render_settings_page(component, **props)
    render inertia: component, props: { settings: -> { Setting.render } }.merge(props)
  end

  def persist_settings(redirect_path: nil, fallback_path: nil, strip_values: false)
    ActiveRecord::Base.transaction do
      settings_params.each_key do |key|
        value = settings_params[key]
        next if value.nil?

        Setting.send("#{key}=", normalize_setting_value(value, strip_values: strip_values))
      end
    end

    redirect_after_settings_persist(redirect_path, fallback_path:, success: t("settings.notices.updated"))
  rescue ActiveRecord::RecordInvalid => e
    Setting.clear_cache
    redirect_after_settings_persist(
      redirect_path,
      fallback_path:,
      alert: t("settings.errors.update_failed"),
      inertia: { errors: e.record.errors },
    )
  rescue StandardError => e
    Setting.clear_cache
    errors = ActiveModel::Errors.new(Setting)
    errors.add(:base, e.message)
    redirect_after_settings_persist(
      redirect_path,
      fallback_path:,
      alert: t("settings.errors.update_failed"),
      inertia: { errors: errors },
    )
  end

  def redirect_after_settings_persist(redirect_path, fallback_path: nil, **)
    if redirect_path
      redirect_to(redirect_path, **)
    else
      redirect_back_or_to(fallback_path || settings_path, **)
    end
  end

  def normalize_setting_value(value, strip_values:)
    return value.strip if strip_values && value.is_a?(String)

    value
  end
end

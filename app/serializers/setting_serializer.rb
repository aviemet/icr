# == Schema Information
#
# Table name: settings
#
#  id         :bigint           not null, primary key
#  value      :text
#  var        :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_settings_on_var  (var) UNIQUE
#
class SettingSerializer < BaseSerializer
  keys_to_ignore = %w[
    payroll_period_type
    on_call_job_title_ids
    on_call_requirement_ids
    on_call_removed_employee_ids
    mar_requirement_ids
    ihss_overnight_service_type_slugs
  ]

  filtered_fields = Setting.defined_fields.reject do |field|
    keys_to_ignore.include?(field.key)
  end

  field_options = filtered_fields.map do |field|
    options = { type: field.type }
    options[:optional] = true if field.default.nil?
    [field.key.to_sym, options]
  end

  attributes(**field_options.to_h)

  attributes(
    payroll_period_type: { type: "PayrollPeriodType" },
    on_call_job_title_ids: { type: "string[]" },
    on_call_requirement_ids: { type: "string[]" },
    mar_requirement_ids: { type: "string[]" },
    ihss_overnight_service_type_slugs: { type: "string[]" },
  )

  type :string, optional: true
  def square_logo_url
    company = Company.instance
    return unless company.square_logo.attached?

    Rails.application.routes.url_helpers.rails_blob_path(
      company.square_logo,
      only_path: true,
    )
  end
end

# == Schema Information
#
# Table name: isp_templates
#
#  id             :uuid             not null, primary key
#  active         :boolean          default(TRUE), not null
#  description    :text
#  name           :string           not null
#  position       :integer          default(0), not null
#  review_cadence :integer          default("quarterly"), not null
#  slug           :string           not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#
# Indexes
#
#  index_isp_templates_on_active  (active)
#  index_isp_templates_on_name    (name) UNIQUE
#  index_isp_templates_on_slug    (slug) UNIQUE
#
class IspTemplateSerializer < ApplicationSerializer
  attributes(
    :name,
    :slug,
    :description,
    :review_cadence,
    :active,
    :position,
  )
end

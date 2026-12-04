# frozen_string_literal: true

# == Schema Information
#
# Table name: report_definitions
#
#  id              :uuid             not null, primary key
#  aggregator_keys :jsonb            not null
#  category        :string
#  columns         :jsonb            not null
#  default_filters :jsonb            not null
#  description     :text
#  format          :string           default("xlsx"), not null
#  grouper_keys    :jsonb            not null
#  mode            :string           default("list"), not null
#  name            :string           not null
#  resource_key    :string           not null
#  slug            :string           not null
#  system          :boolean          default(FALSE), not null
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  created_by_id   :uuid
#
# Indexes
#
#  index_report_definitions_on_category       (category)
#  index_report_definitions_on_created_by_id  (created_by_id)
#  index_report_definitions_on_resource_key   (resource_key)
#  index_report_definitions_on_slug           (slug) UNIQUE
#  index_report_definitions_on_system         (system)
#
# Foreign Keys
#
#  fk_rails_...  (created_by_id => users.id)
#
class ReportDefinitionSerializer < ApplicationSerializer
  object_as :report_definition

  attributes(
    :name,
    :slug,
    :resource_key,
    :mode,
    :format,
    :columns,
    :default_filters,
    :grouper_keys,
    :aggregator_keys,
    :system,
  )

  type "ReportCategory", optional: false
  delegate :category, to: :@object

  type "string", optional: false
  def description
    @object.description.to_s
  end
end

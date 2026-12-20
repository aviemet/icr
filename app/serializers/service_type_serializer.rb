# == Schema Information
#
# Table name: service_types
#
#  id                     :uuid             not null, primary key
#  active                 :boolean          default(TRUE), not null
#  allows_shift_notes     :boolean          default(FALSE), not null
#  assignable             :boolean          default(TRUE), not null
#  bar_left_color         :string
#  bar_right_color        :string
#  billable               :boolean          default(TRUE), not null
#  border_left_color      :string
#  color                  :string           default("#2F6FED"), not null
#  counts_toward_coverage :boolean          default(TRUE), not null
#  name                   :string           not null
#  payable                :boolean          default(TRUE), not null
#  position               :integer          default(0), not null
#  requires_notes         :boolean          default(FALSE), not null
#  slug                   :string           not null
#  system                 :boolean          default(FALSE), not null
#  tracks_mileage         :boolean          default(FALSE), not null
#  created_at             :datetime         not null
#  updated_at             :datetime         not null
#
# Indexes
#
#  index_service_types_on_active    (active)
#  index_service_types_on_name      (name) UNIQUE
#  index_service_types_on_position  (position)
#  index_service_types_on_slug      (slug) UNIQUE
#
class ServiceTypeSerializer < ApplicationSerializer
  object_as :service_type

  attributes(
    :name,
    :slug,
    :active,
    :system,
    :position,
    :assignable,
    :billable,
    :counts_toward_coverage,
    :payable,
    :requires_notes,
    :allows_shift_notes,
    :tracks_mileage,
    :color,
    :border_left_color,
    :bar_left_color,
    :bar_right_color,
  )
end

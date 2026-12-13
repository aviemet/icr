# == Schema Information
#
# Table name: shift_templates
#
#  id           :uuid             not null, primary key
#  name         :string
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  client_id    :uuid
#  household_id :uuid
#
# Indexes
#
#  index_shift_templates_on_client_id     (client_id)
#  index_shift_templates_on_household_id  (household_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (household_id => households.id)
#
class ShiftTemplateSerializer < ApplicationSerializer
  object_as :shift_template

  attributes(
    :name,
    :client_id,
    :household_id,
  )
end

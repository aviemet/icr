# == Schema Information
#
# Table name: employee_matching_taggings
#
#  id              :uuid             not null, primary key
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  employee_id     :uuid             not null
#  matching_tag_id :uuid             not null
#
# Indexes
#
#  idx_on_employee_id_matching_tag_id_6d43561a1d        (employee_id,matching_tag_id) UNIQUE
#  index_employee_matching_taggings_on_employee_id      (employee_id)
#  index_employee_matching_taggings_on_matching_tag_id  (matching_tag_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id) ON DELETE => cascade
#  fk_rails_...  (matching_tag_id => matching_tags.id)
#
class Employee::MatchingTagging < ApplicationRecord
  self.table_name = "employee_matching_taggings"

  belongs_to :employee, inverse_of: :matching_taggings
  belongs_to :matching_tag, inverse_of: :employee_matching_taggings

  validates :matching_tag_id, uniqueness: { scope: :employee_id }
end

# == Schema Information
#
# Table name: isp_template_objectives
#
#  id              :uuid             not null, primary key
#  category        :string
#  description     :text
#  position        :integer          default(0), not null
#  title           :string           not null
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  isp_template_id :uuid             not null
#
# Indexes
#
#  index_isp_template_objectives_on_isp_template_id  (isp_template_id)
#
# Foreign Keys
#
#  fk_rails_...  (isp_template_id => isp_templates.id)
#
class IspTemplateObjective < ApplicationRecord
  belongs_to :isp_template, inverse_of: :isp_template_objectives

  validates :title, presence: true
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
end

# == Schema Information
#
# Table name: client_isp_objectives
#
#  id             :uuid             not null, primary key
#  category       :string
#  description    :text
#  position       :integer          default(0), not null
#  progress_notes :text
#  status         :integer          default("not_started"), not null
#  target_date    :date
#  title          :string           not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  client_isp_id  :uuid             not null
#
# Indexes
#
#  index_client_isp_objectives_on_client_isp_id  (client_isp_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_isp_id => client_isps.id)
#
class Client::IspObjective < ApplicationRecord
  self.table_name = "client_isp_objectives"

  encrypts :description
  encrypts :progress_notes

  enum :status, {
    not_started: 0,
    in_progress: 1,
    achieved: 2,
    discontinued: 3,
  }

  belongs_to :client_isp, class_name: "Client::Isp", inverse_of: :objectives

  validates :title, presence: true
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
end

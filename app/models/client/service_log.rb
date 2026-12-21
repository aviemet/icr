# == Schema Information
#
# Table name: client_service_logs
#
#  id           :uuid             not null, primary key
#  action_items :text
#  follow_up_on :date
#  log_type     :integer          default("client_connect"), not null
#  occurred_on  :date             not null
#  status       :integer          default("open"), not null
#  summary      :text
#  title        :string           not null
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  client_id    :uuid             not null
#
# Indexes
#
#  index_client_service_logs_on_client_id                  (client_id)
#  index_client_service_logs_on_client_id_and_log_type     (client_id,log_type)
#  index_client_service_logs_on_client_id_and_occurred_on  (client_id,occurred_on)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#
class Client::ServiceLog < ApplicationRecord
  self.table_name = "client_service_logs"

  encrypts :summary
  encrypts :action_items

  enum :log_type, {
    client_connect: 0,
    qa: 1,
    assessment: 2,
  }

  enum :status, {
    open: 0,
    completed: 1,
    follow_up_needed: 2,
  }

  belongs_to :client, inverse_of: :service_logs

  validates :title, presence: true
  validates :occurred_on, presence: true

  scope :ordered, -> { order(occurred_on: :desc, created_at: :desc) }
end

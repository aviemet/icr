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
class Client::ServiceLogSerializer < ApplicationSerializer
  object_as :service_log, model: "Client::ServiceLog"

  attributes(
    :client_id,
    :log_type,
    :occurred_on,
    :title,
    :status,
    :follow_up_on,
    :summary,
    :action_items,
  )
end

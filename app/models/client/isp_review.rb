# == Schema Information
#
# Table name: client_isp_reviews
#
#  id             :uuid             not null, primary key
#  attendees      :text
#  next_review_on :date
#  quarter_label  :string
#  reviewed_on    :date             not null
#  status         :integer          default("scheduled"), not null
#  summary        :text
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  client_isp_id  :uuid             not null
#
# Indexes
#
#  index_client_isp_reviews_on_client_isp_id  (client_isp_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_isp_id => client_isps.id)
#
class Client::IspReview < ApplicationRecord
  self.table_name = "client_isp_reviews"

  encrypts :summary
  encrypts :attendees

  enum :status, {
    scheduled: 0,
    completed: 1,
  }

  belongs_to :client_isp, class_name: "Client::Isp", inverse_of: :reviews

  validates :reviewed_on, presence: true

  after_save :advance_isp_next_review_on, if: :completed?

  private

  def advance_isp_next_review_on
    target_date = next_review_on || (reviewed_on + client_isp.cadence_interval)
    return if client_isp.next_review_on == target_date

    client_isp.update!(next_review_on: target_date)
  end
end

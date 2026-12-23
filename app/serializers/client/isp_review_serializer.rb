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
class Client::IspReviewSerializer < ApplicationSerializer
  object_as :isp_review, model: "Client::IspReview"

  attributes(
    :client_isp_id,
    :reviewed_on,
    :quarter_label,
    :status,
    :next_review_on,
    :summary,
    :attendees,
  )
end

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

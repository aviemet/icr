# frozen_string_literal: true

require "rails_helper"

RSpec.describe TimeOff do
  let(:request) { create(:time_off_request) }

  describe TimeOff::DenyRequest do
    it "denies a pending request and records the review" do
      described_class.call(request: request, review_note: "Short staffed")

      expect(request.reload).to be_denied
      expect(request.review_note).to eq("Short staffed")
      expect(request.reviewed_at).to be_present
    end

    it "refuses to deny a request that is no longer pending" do
      request.update!(status: :approved)

      expect { described_class.call(request: request) }.to raise_error(described_class::Error, /not pending/)
      expect(request.reload).to be_approved
    end
  end

  describe TimeOff::CancelRequest do
    it "cancels a pending request" do
      described_class.call(request: request)

      expect(request.reload).to be_canceled
    end

    it "refuses to cancel a reviewed request" do
      request.update!(status: :denied)

      expect { described_class.call(request: request) }.to raise_error(described_class::Error, /not pending/)
      expect(request.reload).to be_denied
    end
  end
end

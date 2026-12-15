# frozen_string_literal: true

module TimeOff
  class ApproveRequest
    class Error < StandardError; end

    class ConflictError < Error
      attr_reader :conflicts

      def initialize(conflicts)
        @conflicts = conflicts
        super(
          I18n.t(
            "time_off_requests.approve_has_conflicts",
            count: conflicts.size,
          ),
        )
      end
    end

    def self.call(request:, review_note: nil)
      new(request: request, review_note: review_note).call
    end

    def initialize(request:, review_note:)
      @request = request
      @review_note = review_note
    end

    def call
      raise Error, "request is not pending" unless @request.pending?

      conflicts = TimeOff::ConflictShifts.call(@request)
      raise ConflictError, conflicts if conflicts.any?

      ActiveRecord::Base.transaction do
        shift = CreateLeaveShift.call(
          employee: @request.employee,
          service_type_slug: @request.service_type_slug,
          starts_at: @request.starts_at,
          ends_at: @request.ends_at,
          name: "#{@request.kind.upcase} leave",
        )

        @request.update!(
          status: :approved,
          reviewed_at: Time.current,
          review_note: @review_note,
          shift: shift,
        )
      end

      @request
    end
  end
end

module Evv
  class ReviewController < ApplicationController
    include FeatureFlagged

    require_feature :evv_clock

    # @route GET /evv (evv_review)
    def index
      authorize ClockEntry, :review?

      entries = policy_scope(ClockEntry)
        .review_queue
        .includes(employee: :person, shift: { calendar_event: { clients: :person } })

      render inertia: "Evv/Review", props: {
        entries: ClockEntrySerializer.many(entries),
        revision_reasons: Setting.evv_revision_reasons,
      }
    end

    # @route PATCH /evv/:id/reconcile (reconcile_evv_entry)
    def reconcile
      entry = ClockEntry.find(params.expect(:id))
      authorize entry, :reconcile?

      result = Evv::Reconcile.call(
        clock_entry: entry,
        reconciled_starts_at: params[:reconciled_starts_at],
        reconciled_ends_at: params[:reconciled_ends_at],
        revision_reason_code: params[:revision_reason_code],
        employee_note: params[:employee_note],
        verify: ActiveModel::Type::Boolean.new.cast(params[:verify]),
      )

      if result.success?
        redirect_to evv_review_path, notice: I18n.t("evv.reconciled", default: "Clock entry reconciled.")
      else
        redirect_to evv_review_path, alert: result.error
      end
    end
  end
end

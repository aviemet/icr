module Evv
  class ReviewController < ApplicationController
    include FeatureFlagged

    require_feature :evv_clock

    # @route GET /evv (evv_review)
    def index
      authorize ClockEntry, :review?

      period = PayPeriod.find_by!(slug: params.expect(:period)) if params[:period].present?
      entries = review_entries(period).includes(employee: :person, shift: { calendar_event: { clients: :person } })

      render inertia: "Evv/Review", props: {
        entries: ClockEntrySerializer.many(entries),
        missed_visits: Shifts::MissedVisitSerializer.many(missed_visits(period)),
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
        redirect_back_or_to evv_review_path, notice: t("evv.reconciled")
      else
        redirect_back_or_to evv_review_path, alert: result.error
      end
    end

    # @route POST /evv/shifts/:shift_id/entry (evv_shift_entry)
    def create
      shift = Shift.find(params.expect(:shift_id))
      authorize ClockEntry.new(shift_id: shift.id, employee_id: shift.employee_id), :reconcile?

      result = Evv::RecordMissedVisit.call(
        shift: shift,
        starts_at: params[:starts_at],
        ends_at: params[:ends_at],
        revision_reason_code: params[:revision_reason_code],
        verify: true,
      )

      if result.success?
        redirect_back_or_to evv_review_path, notice: t("evv.missed_visit_recorded")
      else
        redirect_back_or_to evv_review_path, alert: result.error
      end
    end

    private

    # A payroll row links to its own shift or entry, which may already be verified.
    def review_entries(period)
      reviewable = policy_scope(ClockEntry, policy_scope_class: ClockEntryPolicy::ReviewScope)
      return reviewable.where(id: params[:entry]) if params[:entry].present?
      return reviewable.where(shift_id: params[:shift]) if params[:shift].present?
      return reviewable.review_queue unless period

      reviewable.review_queue.where(shift_id: PayPeriod.shifts_overlapping_period(period).select(:id))
    end

    def missed_visits(period)
      return [] if params[:entry].present?

      shifts = policy_scope(Shift, policy_scope_class: ClockEntryPolicy::MissingShiftScope)
      Evv::MissingPunches.call(shifts, period: period, shift_id: params[:shift])
    end
  end
end

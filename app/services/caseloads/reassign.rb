class Caseloads::Reassign
  Result = Struct.new(:success?, :error_message, :new_assignment, keyword_init: true)

  def self.call(assignment:, new_manager_id:, ends_at: nil, starts_at: nil)
    new(
      assignment: assignment,
      new_manager_id: new_manager_id,
      ends_at: ends_at,
      starts_at: starts_at,
    ).call
  end

  def initialize(assignment:, new_manager_id:, ends_at:, starts_at:)
    @assignment = assignment
    @new_manager_id = new_manager_id
    @ends_at = ends_at
    @starts_at = starts_at
  end

  def call
    if @new_manager_id.blank?
      return failure(I18n.t("caseloads.reassign.manager_required"))
    end

    if @new_manager_id.to_s == @assignment.manager_id.to_s
      return Result.new(success?: true, new_assignment: @assignment)
    end

    if dates_partially_provided?
      return failure(I18n.t("caseloads.reassign.dates_required"))
    end

    resolved_ends_at, resolved_starts_at = resolve_transition_times

    if resolved_ends_at < @assignment.starts_at
      return failure(I18n.t("caseloads.reassign.ends_before_starts"))
    end

    if dates_provided?
      if resolved_starts_at.to_date <= resolved_ends_at.to_date
        return failure(I18n.t("caseloads.reassign.starts_not_after_ends"))
      end
    elsif resolved_starts_at <= resolved_ends_at
      return failure(I18n.t("caseloads.reassign.starts_not_after_ends"))
    end

    new_assignment = nil

    ActiveRecord::Base.transaction do
      @assignment.update!(ends_at: resolved_ends_at)
      new_assignment = ClientsManager.create!(
        client_id: @assignment.client_id,
        manager_id: @new_manager_id,
        starts_at: resolved_starts_at,
      )
    end

    Result.new(success?: true, new_assignment: new_assignment)
  rescue ActiveRecord::RecordInvalid => e
    failure(e.record.errors.full_messages.to_sentence)
  end

  private

  def dates_provided?
    @ends_at.present? && @starts_at.present?
  end

  def dates_partially_provided?
    @ends_at.present? ^ @starts_at.present?
  end

  def resolve_transition_times
    if dates_provided?
      [parse_day(@ends_at).end_of_day, parse_day(@starts_at).beginning_of_day]
    else
      [Time.current, 1.second.from_now]
    end
  end

  def parse_day(value)
    case value
    when Date then value
    when Time, ActiveSupport::TimeWithZone then value.to_date
    else Date.parse(value.to_s)
    end
  end

  def failure(message)
    Result.new(success?: false, error_message: message)
  end
end

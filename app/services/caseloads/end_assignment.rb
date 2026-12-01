class Caseloads::EndAssignment
  Result = Struct.new(:success?, :error_message, keyword_init: true)

  def self.call(assignment:, ends_at: nil)
    new(assignment: assignment, ends_at: ends_at).call
  end

  def initialize(assignment:, ends_at:)
    @assignment = assignment
    @ends_at = ends_at
  end

  def call
    resolved_ends_at = if @ends_at.blank?
                         Time.current
                       else
                         parse_day(@ends_at).end_of_day
                       end

    if resolved_ends_at < @assignment.starts_at
      return Result.new(
        success?: false,
        error_message: I18n.t("caseloads.reassign.ends_before_starts"),
      )
    end

    @assignment.update!(ends_at: resolved_ends_at)
    Result.new(success?: true)
  rescue ActiveRecord::RecordInvalid => e
    Result.new(success?: false, error_message: e.record.errors.full_messages.to_sentence)
  end

  private

  def parse_day(value)
    case value
    when Date then value
    when Time, ActiveSupport::TimeWithZone then value.to_date
    else Date.parse(value.to_s)
    end
  end
end

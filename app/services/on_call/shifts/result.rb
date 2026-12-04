class OnCall::Shifts::Result
  attr_reader :shift, :errors

  def self.success(shift)
    new(shift: shift, errors: {})
  end

  def self.failure(errors)
    new(shift: nil, errors: errors)
  end

  def self.from_record(record)
    failure(record.errors.to_hash.transform_values { |messages| messages.first.to_s.upcase_first })
  end

  def initialize(shift:, errors:)
    @shift = shift
    @errors = errors
  end

  def success?
    errors.empty?
  end
end

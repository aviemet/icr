class Mar::WitnessVerification
  MAX_FAILURES = 5
  LOCKOUT = 15.minutes

  Result = Struct.new(:witness, :error_key, keyword_init: true) do
    def ok?
      witness.present?
    end
  end

  def self.call(...)
    new(...).call
  end

  def initialize(witness_id:, password:, actor:, request:)
    @witness_id = witness_id
    @password = password
    @actor = actor
    @request = request
  end

  def call
    return failure(:witness_required) if witness_id.blank?

    witness = Employee.actively_employed.includes(person: :user).find_by(id: witness_id)
    user = witness&.person&.user
    return failure(:witness_invalid) if witness.nil? || user.nil?
    return failure(:witness_same_as_actor) if actor && witness.id == actor.id
    return failure(:witness_locked) if locked?(user)
    return failure(:witness_unavailable) unless user.active_for_authentication?

    if password.blank? || !user.valid_password?(password)
      AuthenticationEvent.record!(user:, event: "witness_failure", request:, metadata: metadata)
      return failure(:witness_invalid)
    end

    AuthenticationEvent.record!(user:, event: "witness_verified", request:, metadata: metadata)
    Result.new(witness:)
  end

  private

  attr_reader :witness_id, :password, :actor, :request

  def locked?(user)
    AuthenticationEvent.where(user:, event: "witness_failure", created_at: LOCKOUT.ago..).count >= MAX_FAILURES
  end

  def metadata
    { "actor_employee_id" => actor&.id }
  end

  def failure(error_key)
    Result.new(witness: nil, error_key:)
  end
end

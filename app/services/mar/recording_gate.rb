class Mar::RecordingGate
  Result = Struct.new(:allowed, :error_key, :shift, :off_shift, keyword_init: true) do
    def allowed?
      allowed
    end
  end

  def self.call(user:, client:, at: Time.current)
    new(user:, client:, at:).call
  end

  def initialize(user:, client:, at:)
    @user = user
    @client = client
    @at = at
    @access = Mar::Access.new(user)
  end

  def call
    employee = access.employee
    return deny(:no_employee) if employee.nil?
    return deny(:not_permitted) unless policy.create?
    return deny(:no_relationship) unless access.record_for?(client)
    return deny(:unqualified) unless Mar::QualificationGate.call(employee)

    shift = Clients::OnShift.for_employee(employee, client:, at:).first
    return Result.new(allowed: true, shift:, off_shift: false) if shift

    return deny(:no_active_shift) if Setting.mar_require_active_shift && !policy.review?

    Result.new(allowed: true, shift: nil, off_shift: true)
  end

  private

  attr_reader :user, :client, :at, :access

  def policy
    @policy ||= Mar::AdministrationPolicy.new(user, Mar::Administration)
  end

  def deny(error_key)
    Result.new(allowed: false, error_key:, shift: nil, off_shift: false)
  end
end
